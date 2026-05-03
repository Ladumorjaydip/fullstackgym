const asyncHandler = require("express-async-handler");
const Trainer = require("../Model/Trainer");
const User = require("../Model/User");

// @desc    Get all trainers
// @route   GET /api/trainers
// @access  Public
const getTrainers = asyncHandler(async (req, res) => {
    const trainers = await Trainer.find({});
    res.json(trainers);
});

// @desc    Add a new trainer
// @route   POST /api/trainers
// @access  Private/Owner/Admin
const createTrainer = asyncHandler(async (req, res) => {
    const { name, specialization, experience, phone, email, image } = req.body;

    const userAccount = await User.findOne({ email });

    const trainer = await Trainer.create({
        name,
        specialization,
        experience,
        phone,
        email,
        image,
        user: userAccount ? userAccount._id : undefined
    });

    if (trainer) {
        res.status(201).json(trainer);
    } else {
        res.status(400);
        throw new Error("Invalid trainer data");
    }
});

// @desc    Update a trainer
// @route   PUT /api/trainers/:id
// @access  Private/Owner/Admin
const updateTrainer = asyncHandler(async (req, res) => {
    const trainer = await Trainer.findById(req.params.id);

    if (trainer) {
        trainer.name = req.body.name || trainer.name;
        trainer.specialization = req.body.specialization || trainer.specialization;
        trainer.experience = req.body.experience || trainer.experience;
        trainer.phone = req.body.phone || trainer.phone;
        trainer.email = req.body.email || trainer.email;
        trainer.image = req.body.image || trainer.image;

        const updatedTrainer = await trainer.save();
        res.json(updatedTrainer);
    } else {
        res.status(404);
        throw new Error("Trainer not found");
    }
});

// @desc    Delete a trainer
// @route   DELETE /api/trainers/:id
// @access  Private/Owner/Admin
const deleteTrainer = asyncHandler(async (req, res) => {
    const trainer = await Trainer.findById(req.params.id);

    if (trainer) {
        await trainer.deleteOne();
        res.json({ message: "Trainer removed" });
    } else {
        res.status(404);
        throw new Error("Trainer not found");
    }
});

module.exports = {
    getTrainers,
    createTrainer,
    updateTrainer,
    deleteTrainer
};
