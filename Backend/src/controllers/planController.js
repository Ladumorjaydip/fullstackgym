const asyncHandler = require("express-async-handler");
const Plan = require("../Model/Plan");

// @desc    Get all base gym plans
// @route   GET /api/plans
// @access  Public
const getPlans = asyncHandler(async (req, res) => {
    const plans = await Plan.find({});
    res.json(plans);
});

// @desc    Create a new gym plan (Admin only)
// @route   POST /api/plans
// @access  Private/Admin
const createPlan = asyncHandler(async (req, res) => {
    const { name, duration, durationDays, price, features, videoUrl } = req.body;

    const plan = await Plan.create({
        name,
        duration,
        durationDays,
        price,
        features,
        videoUrl
    });

    res.status(201).json(plan);
});

module.exports = {
    getPlans,
    createPlan
};
