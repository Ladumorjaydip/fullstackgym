const mongoose = require("mongoose");

const trainerPlanSchema = new mongoose.Schema({
    trainer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Trainer",
        required: true
    },
    name: {
        type: String,
        required: true,
        trim: true
    },
    durationDays: {
        type: Number,
        required: true
    },
    price: {
        type: Number,
        required: true
    },
    description: {
        type: String
    },
    features: [{
        type: String
    }],
    createdAt: {
        type: Date,
        default: Date.now
    }
});

const TrainerPlan = mongoose.model("TrainerPlan", trainerPlanSchema);
module.exports = TrainerPlan;
