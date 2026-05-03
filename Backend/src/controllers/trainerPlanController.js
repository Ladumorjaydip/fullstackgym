const asyncHandler = require("express-async-handler");
const TrainerPlan = require("../Model/TrainerPlan");
const Trainer = require("../Model/Trainer");

// @desc    Create a trainer plan
// @route   POST /api/trainer-plans
// @access  Private/Trainer
const createTrainerPlan = asyncHandler(async (req, res) => {
    const { name, durationDays, price, description, features } = req.body;
    
    // Find trainer profile (ID then email fallback)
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
        throw new Error("Trainer profile not found");
    }

    const plan = await TrainerPlan.create({
        trainer: trainer._id,
        name,
        durationDays,
        price,
        description,
        features
    });

    res.status(201).json(plan);
});

// @desc    Get all trainer plans (public)
// @route   GET /api/trainer-plans
// @access  Public
const getTrainerPlans = asyncHandler(async (req, res) => {
    const plans = await TrainerPlan.find({}).populate('trainer');
    res.json(plans);
});

// @desc    Get trainer plans by trainer ID
// @route   GET /api/trainer-plans/trainer/:trainerId
// @access  Public
const getPlansByTrainer = asyncHandler(async (req, res) => {
    const plans = await TrainerPlan.find({ trainer: req.params.trainerId }).populate('trainer');
    res.json(plans);
});

// @desc    Get my trainer plans
// @route   GET /api/trainer-plans/my
// @access  Private/Trainer
const getMyTrainerPlans = asyncHandler(async (req, res) => {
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
        throw new Error("Trainer profile not found");
    }

    const plans = await TrainerPlan.find({ trainer: trainer._id });
    res.json(plans);
});

// @desc    Update a trainer plan
// @route   PUT /api/trainer-plans/:id
// @access  Private/Trainer
const updateTrainerPlan = asyncHandler(async (req, res) => {
    const plan = await TrainerPlan.findById(req.params.id);
    if (!plan) {
        res.status(404);
        throw new Error("Plan not found");
    }

    let trainer = await Trainer.findOne({ user: req.user._id });
    if (!trainer) {
        trainer = await Trainer.findOne({ email: req.user.email });
        if (trainer && !trainer.user) {
            trainer.user = req.user._id;
            await trainer.save();
        }
    }

    if (!trainer || plan.trainer.toString() !== trainer._id.toString()) {
        res.status(401);
        throw new Error("Not authorized to update this plan");
    }

    plan.name = req.body.name || plan.name;
    plan.durationDays = req.body.durationDays || plan.durationDays;
    plan.price = req.body.price || plan.price;
    plan.description = req.body.description || plan.description;
    plan.features = req.body.features || plan.features;

    const updatedPlan = await plan.save();
    res.json(updatedPlan);
});

// @desc    Delete a trainer plan
// @route   DELETE /api/trainer-plans/:id
// @access  Private/Trainer
const deleteTrainerPlan = asyncHandler(async (req, res) => {
    const plan = await TrainerPlan.findById(req.params.id);
    if (!plan) {
        res.status(404);
        throw new Error("Plan not found");
    }

    let trainer = await Trainer.findOne({ user: req.user._id });
    if (!trainer) {
        trainer = await Trainer.findOne({ email: req.user.email });
        if (trainer && !trainer.user) {
            trainer.user = req.user._id;
            await trainer.save();
        }
    }

    if (!trainer || plan.trainer.toString() !== trainer._id.toString()) {
        res.status(401);
        throw new Error("Not authorized to delete this plan");
    }

    await plan.deleteOne();
    res.json({ message: "Plan removed" });
});

module.exports = {
    createTrainerPlan,
    getTrainerPlans,
    getPlansByTrainer,
    getMyTrainerPlans,
    updateTrainerPlan,
    deleteTrainerPlan
};
