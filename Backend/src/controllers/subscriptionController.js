const asyncHandler = require("express-async-handler");
const Subscription = require("../Model/Subscription");
const TrainerPlan = require("../Model/TrainerPlan");
const Plan = require("../Model/Plan");
const Trainer = require("../Model/Trainer");
const Notification = require("../Model/Notification");
const User = require("../Model/User");

// @desc    Subscribe to a plan (gym plan or trainer plan)
// @route   POST /api/subscriptions/subscribe
// @access  Private
const createSubscription = asyncHandler(async (req, res) => {
    const { planId, trainerPlanId, trainerId, paymentId, isTrial } = req.body;

    let durationDays = 30; // default
    let planData = null;

    if (isTrial) {
        // Free Trial: 5 days
        durationDays = 5;
        planData = { name: "5-Day Free Trial", price: 0 };
    } else if (trainerPlanId) {
        // CHECK: Compulsory Gym Fee
        const activeGymFee = await Subscription.findOne({
            user: req.user._id,
            plan: { $ne: null },
            status: "active",
            endDate: { $gt: new Date() }
        });

        if (!activeGymFee) {
            res.status(403);
            throw new Error("Compulsory Gym Fee (Base Plan) is required before subscribing to a Trainer Plan.");
        }

        planData = await TrainerPlan.findById(trainerPlanId);
        if (!planData) {
            res.status(404);
            throw new Error("Trainer plan not found");
        }
        durationDays = planData.durationDays;
    } else if (planId) {
        planData = await Plan.findById(planId);
        if (!planData) {
            res.status(404);
            throw new Error("Plan not found");
        }
        durationDays = planData.durationDays || 30;
    } else {
        res.status(400);
        throw new Error("Must provide planId or trainerPlanId");
    }

    const startDate = new Date();
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + durationDays);

    const subscription = await Subscription.create({
        user: req.user._id,
        plan: planId || undefined,
        trainerPlan: trainerPlanId || undefined,
        trainer: trainerId || undefined,
        startDate,
        endDate,
        status: isTrial ? 'active' : 'pending', // Trials are active immediately, paid plans are pending
        paymentId: isTrial ? "TRIAL-" + Math.random().toString(36).substr(2, 6).toUpperCase() : (paymentId || "SUB-" + Math.random().toString(36).substr(2, 9).toUpperCase())
    });

    if (trainerId) {
        const customer = await User.findById(req.user._id);
        await Notification.create({
            recipient: trainerId,
            recipientModel: 'Trainer',
            senderName: customer.name,
            message: `New subscription: ${customer.name} subscribed to ${planData.name}.`,
            type: 'PAYMENT_ACCEPTED'
        });
    }

    res.status(201).json(subscription);
});

// @desc    Get logged in user's subscriptions
// @route   GET /api/subscriptions/my
// @access  Private
const getMySubscriptions = asyncHandler(async (req, res) => {
    const subscriptions = await Subscription.find({ user: req.user._id })
        .populate('plan')
        .populate('trainerPlan')
        .populate('trainer')
        .sort({ createdAt: -1 });

    res.json(subscriptions);
});

// @desc    Get subscribed members for logged in trainer
// @route   GET /api/subscriptions/my-members
// @access  Private/Trainer
const getTrainerMembers = asyncHandler(async (req, res) => {
    const trainer = await Trainer.findOne({ user: req.user._id });
    if (!trainer) {
        res.status(404);
        throw new Error("Trainer profile not found");
    }

    const subscriptions = await Subscription.find({ trainer: trainer._id, status: 'active' })
        .populate('user', 'name email phone')
        .populate('trainerPlan')
        .sort({ endDate: 1 });

    res.json(subscriptions);
});

// @desc    Get all subscriptions
// @route   GET /api/subscriptions/all
// @access  Private/Owner/Admin
const getAllSubscriptions = asyncHandler(async (req, res) => {
    const subscriptions = await Subscription.find({})
        .populate('user', 'name email')
        .populate('plan')
        .populate('trainerPlan')
        .populate('trainer')
        .sort({ createdAt: -1 });

    res.json(subscriptions);
});

// @desc    Reject a subscription (by Owner/Admin/Trainer)
// @route   PUT /api/subscriptions/reject/:id
// @access  Private/Owner/Admin/Trainer
const rejectSubscription = asyncHandler(async (req, res) => {
    const subscription = await Subscription.findById(req.params.id);

    if (!subscription) {
        res.status(404);
        throw new Error("Subscription not found");
    }

    // Authorization check: Admin/Owner can reject anything, Trainer can only reject their own plans
    if (req.user.role === "trainer") {
        const trainer = await Trainer.findOne({ user: req.user._id });
        if (!trainer || (subscription.trainer && subscription.trainer.toString() !== trainer._id.toString())) {
            res.status(401);
            throw new Error("Not authorized to reject this subscription");
        }
    }

    subscription.status = "rejected";
    subscription.rejectedAt = new Date();
    await subscription.save();

    res.json({ message: "Subscription rejected. It will be removed from records in 3 hours.", subscription });
});

// @desc    Accept a subscription (Only Owner)
// @route   PUT /api/subscriptions/accept/:id
// @access  Private/Owner
const acceptSubscription = asyncHandler(async (req, res) => {
    // Extra security: even if middleware passes, double check role is 'owner'
    if (req.user.role !== 'owner') {
        res.status(401);
        throw new Error("Only the gym Owner can accept subscriptions.");
    }

    const subscription = await Subscription.findById(req.params.id);

    if (!subscription) {
        res.status(404);
        throw new Error("Subscription not found");
    }

    subscription.status = "active";
    subscription.rejectedAt = undefined; // Clear if it was somehow set
    await subscription.save();

    res.json({ message: "Subscription accepted and is now active.", subscription });
});

// @desc    Delete a subscription (Admin/Owner)
// @route   DELETE /api/subscriptions/:id
// @access  Private/Owner/Admin
const deleteSubscription = asyncHandler(async (req, res) => {
    const subscription = await Subscription.findById(req.params.id);

    if (!subscription) {
        res.status(404);
        throw new Error("Subscription not found");
    }

    await subscription.deleteOne();
    res.json({ message: "Subscription record deleted permanently" });
});

module.exports = {
    createSubscription,
    getMySubscriptions,
    getTrainerMembers,
    getAllSubscriptions,
    rejectSubscription,
    acceptSubscription,
    deleteSubscription
};
