const asyncHandler = require("express-async-handler");
const { GoogleGenerativeAI } = require("@google/generative-ai");
const User = require("../Model/User");
const Subscription = require("../Model/Subscription");
const Trainer = require("../Model/Trainer");
const Booking = require("../Model/Booking");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// ─── Helper: fetch gym stats summary ────────────────────────────────────────
async function getGymStatsSummary(user) {
    try {
        if (user.role === "trainer") {
            const trainer = await Trainer.findOne({ user: user._id }) ||
                            await Trainer.findOne({ email: user.email });
            if (!trainer) return "Trainer profile not linked in DB.";

            const bookings = await Booking.find({ trainer: trainer._id }).populate("customer");
            const customers = new Set(bookings.map(b => b.customer?._id?.toString()).filter(Boolean)).size;
            const revenue   = bookings.reduce((acc, b) => acc + (b.amount || 0), 0);

            return `Trainer: ${user.name} | Customers: ${customers} | Personal Revenue: ₹${revenue}`;
        }

        // Admin / Owner
        const totalMembers  = await User.countDocuments({ role: "member" });
        const totalTrainers = await Trainer.countDocuments({});
        const activeSubs    = await Subscription.find({ status: "active" }).populate("plan").populate("trainerPlan");

        let gymRevenue = 0, trainerRevenue = 0;
        activeSubs.forEach(sub => {
            if (sub.plan)        gymRevenue     += sub.plan.price       || 0;
            if (sub.trainerPlan) trainerRevenue += sub.trainerPlan.price || 0;
        });

        const sevenDays = new Date(); sevenDays.setDate(sevenDays.getDate() + 7);
        const expiringSoon = await Subscription.countDocuments({
            status: "active", endDate: { $lte: sevenDays, $gte: new Date() }
        });

        const allSubs  = await Subscription.find({}).populate("plan");
        const planMap  = {};
        allSubs.forEach(s => { if (s.plan) planMap[s.plan.name] = (planMap[s.plan.name] || 0) + 1; });
        const topPlans = Object.entries(planMap)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 3)
            .map(([name, count]) => `${name}(${count})`)
            .join(", ");

        return [
            `Total Members: ${totalMembers}`,
            `Active Trainers: ${totalTrainers}`,
            `Gym Fee Revenue: ₹${gymRevenue}`,
            `Trainer Plan Revenue: ₹${trainerRevenue}`,
            `Total Revenue: ₹${gymRevenue + trainerRevenue}`,
            `Subscriptions Expiring in 7 Days: ${expiringSoon}`,
            `Top Plans: ${topPlans || "N/A"}`,
        ].join(" | ");
    } catch (e) {
        console.error("Stats fetch error:", e);
        return "Unable to fetch live stats right now.";
    }
}

// ─── Controller 1: Owner / Trainer Revenue Bot ──────────────────────────────
// POST /api/chat/revenue
const ownerTrainerChat = asyncHandler(async (req, res) => {
    const { message, history = [] } = req.body;
    if (!message) { res.status(400); throw new Error("Message is required"); }

    const gymStats  = await getGymStatsSummary(req.user);
    const roleLabel = req.user.role.charAt(0).toUpperCase() + req.user.role.slice(1);

    const systemInstruction = `You are GymAI, the intelligent business assistant for the FitNFine gym management platform.
You are talking with ${req.user.name}, who is a ${roleLabel}.
Today's date: ${new Date().toDateString()}.

LIVE GYM DATA (as of now):
${gymStats}

Your role:
- Help ${roleLabel}s understand their gym's performance and revenue.
- Answer questions about members, trainers, subscriptions, and revenue clearly.
- Give actionable business insights and recommendations.
- For revenue questions, always reference the live data above.
- Keep responses concise, professional, and data-driven.
- Format lists nicely. Use ₹ for currency. Highlight key figures.
- If asked something outside gym management, politely redirect.`;

    const model = genAI.getGenerativeModel({
        model: "gemini-2.0-flash",
        systemInstruction,
    });

    // Build chat history in Gemini format
    const geminiHistory = history.map(h => ({
        role: h.role === "user" ? "user" : "model",
        parts: [{ text: h.text }],
    }));

    try {
        const chat = model.startChat({ history: geminiHistory });
        const result = await chat.sendMessage(message);
        const text   = result.response.text();
        res.json({ reply: text });
    } catch (apiError) {
        console.error("Gemini API Error (revenue):", apiError.message || apiError);
        const isQuota = apiError.message?.includes('429') || apiError.message?.includes('quota');
        res.status(isQuota ? 429 : 502).json({
            reply: isQuota
                ? "⏳ AI rate limit reached. Please wait 30 seconds and try again."
                : "⚠️ AI service temporarily unavailable. Please try again in a moment."
        });
    }
});

// ─── Controller 2: Member FitBot ─────────────────────────────────────────────
// POST /api/chat/fitbot  (auth optional)
const memberChat = asyncHandler(async (req, res) => {
    const { message, history = [], userProfile = {} } = req.body;
    if (!message) { res.status(400); throw new Error("Message is required"); }

    const { name = "Athlete", goal = "general fitness", weight = null, height = null } = userProfile;
    const profileLine = [
        name !== "Athlete" ? `Name: ${name}` : null,
        goal   ? `Goal: ${goal}` : null,
        weight ? `Current Weight: ${weight} kg` : null,
        height ? `Height: ${height} cm` : null,
    ].filter(Boolean).join(", ");

    const systemInstruction = `You are FitBot, the expert AI fitness and wellness assistant for FitNFine gym members.
${profileLine ? `Member profile: ${profileLine}` : ""}
Today: ${new Date().toDateString()}.

Your expertise includes:
1. **Pre-workout plans** — warm-ups, activation exercises, what to do before training.
2. **Workout routines** — muscle group splits, sets/reps, progressive overload tips.
3. **Exercise explanations** — correct form, common mistakes, muscle targeting.
4. **Post-meal timing** — what to eat before/after workouts, protein intake, recovery meals.
5. **Weight management** — realistic weight gain bulking plans and weight loss cutting strategies.
6. **Nutrition guidance** — macro basics, meal timing, hydration.

Rules:
- Be friendly, motivating, and easy to understand.
- Always format workout plans as numbered lists with sets/reps.
- For exercise explanations, include: primary muscles, steps, common mistakes.
- For diet advice, always mention consulting a nutritionist for medical concerns.
- Use emojis sparingly for energy (💪 🔥 ✅).
- Keep answers focused and actionable — avoid waffle.
- If asked non-fitness questions, politely say you specialise in fitness & nutrition.`;

    const model = genAI.getGenerativeModel({
        model: "gemini-2.0-flash",
        systemInstruction,
    });

    const geminiHistory = history.map(h => ({
        role: h.role === "user" ? "user" : "model",
        parts: [{ text: h.text }],
    }));

    try {
        const chat = model.startChat({ history: geminiHistory });
        const result = await chat.sendMessage(message);
        const text   = result.response.text();
        res.json({ reply: text });
    } catch (apiError) {
        console.error("Gemini API Error (fitbot):", apiError.message || apiError);
        const isQuota = apiError.message?.includes('429') || apiError.message?.includes('quota');
        res.status(isQuota ? 429 : 502).json({
            reply: isQuota
                ? "⏳ AI rate limit reached. Please wait 30 seconds and try again."
                : "⚠️ AI service temporarily unavailable. Please try again in a moment."
        });
    }
});

module.exports = { ownerTrainerChat, memberChat };
