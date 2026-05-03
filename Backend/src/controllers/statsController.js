const asyncHandler = require("express-async-handler");
const User = require("../Model/User");
const Trainer = require("../Model/Trainer");
const Subscription = require("../Model/Subscription");
const Plan = require("../Model/Plan");
const Booking = require("../Model/Booking");

// @desc    Get dashboard statistics
// @route   GET /api/stats/dashboard
// @access  Private/Owner/Admin/Trainer
const getDashboardStats = asyncHandler(async (req, res) => {
    if (req.user.role === "trainer") {
        // Stats for a specific trainer
        // Try finding by user ID, fallback to email if not linked
        let trainer = await Trainer.findOne({ user: req.user._id });
        if (!trainer) {
            trainer = await Trainer.findOne({ email: req.user.email });
            if (trainer && !trainer.user) {
                trainer.user = req.user._id;
                await trainer.save();
            }
        }

        if (!trainer) {
            res.status(404);
            throw new Error("Trainer profile not found. Please contact admin to link your account.");
        }

        const bookings = await Booking.find({ trainer: trainer._id }).populate("customer");
        const customerIds = bookings
            .map(b => b.customer?._id?.toString())
            .filter(id => id); // Remove undefined/null ids
        const totalCustomers = new Set(customerIds).size;
        const totalRevenue = bookings.reduce((acc, b) => acc + (b.amount || 0), 0);
        
        // Recent Bookings (Customers)
        const recentMembers = bookings
            .sort((a, b) => b.createdAt - a.createdAt)
            .slice(0, 5)
            .map(b => ({
                _id: b.customer?._id,
                name: b.customer?.name || "Deleted User",
                createdAt: b.createdAt,
                email: b.customer?.email || "N/A"
            }));

        return res.json({
            totalMembers: totalCustomers,
            totalTrainers: 1, // Only them
            totalRevenue: totalRevenue.toLocaleString('en-IN', { style: 'currency', currency: 'INR' }),
            expiringSoon: 0, 
            recentMembers,
            popularPlans: []
        });
    }

    // Original logic for Admin/Owner
    // 1. Total Members
    const totalMembers = await User.countDocuments({ role: "member" });

    // 2. Active Trainers
    const totalTrainers = await Trainer.countDocuments({});

    // 3. Revenue Calculation (Split between Gym Fees and Trainer Plans)
    const activeSubscriptions = await Subscription.find({ status: "active" })
        .populate("plan")
        .populate("trainerPlan");
    
    let gymRevenue = 0;
    let trainerRevenue = 0;

    activeSubscriptions.forEach(sub => {
        if (sub.plan) gymRevenue += (sub.plan.price || 0);
        if (sub.trainerPlan) trainerRevenue += (sub.trainerPlan.price || 0);
    });

    const totalRevenue = gymRevenue + trainerRevenue;

    // 4. Expiring Soon (Subscriptions ending in the next 7 days)
    const sevenDaysFromNow = new Date();
    sevenDaysFromNow.setDate(sevenDaysFromNow.getDate() + 7);
    
    const expiringSoonCount = await Subscription.countDocuments({
        status: "active",
        endDate: { $lte: sevenDaysFromNow, $gte: new Date() }
    });

    // 5. Recent Members (Last 5 registered users)
    const recentMembers = await User.find({ role: "member" })
        .sort({ createdAt: -1 })
        .limit(5)
        .select("name createdAt email");

    // 6. Plan Popularity
    const allSubs = await Subscription.find({}).populate("plan");
    const planCounts = {};
    allSubs.forEach(sub => {
        if (sub.plan) {
            planCounts[sub.plan.name] = (planCounts[sub.plan.name] || 0) + 1;
        }
    });
    
    const popularPlans = Object.keys(planCounts).map(name => ({
        name,
        count: planCounts[name],
        percentage: Math.round((planCounts[name] / (allSubs.length || 1)) * 100)
    })).sort((a, b) => b.count - a.count).slice(0, 3);

    res.json({
        totalMembers,
        totalTrainers,
        gymRevenue: gymRevenue.toLocaleString('en-IN', { style: 'currency', currency: 'INR' }),
        trainerRevenue: trainerRevenue.toLocaleString('en-IN', { style: 'currency', currency: 'INR' }),
        totalRevenue: totalRevenue.toLocaleString('en-IN', { style: 'currency', currency: 'INR' }),
        expiringSoon: expiringSoonCount,
        recentMembers,
        popularPlans
    });
});

module.exports = { getDashboardStats };
