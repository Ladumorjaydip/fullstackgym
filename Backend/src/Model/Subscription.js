const mongoose = require("mongoose");

const subscriptionSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    plan: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Plan",
        required: false
    },
    trainerPlan: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "TrainerPlan",
        required: false
    },
    trainer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Trainer",
        required: false
    },
    startDate: {
        type: Date,
        default: Date.now
    },
    endDate: {
        type: Date,
        required: true
    },
    status: {
        type: String,
        enum: ["active", "expired", "cancelled", "pending", "rejected"],
        default: "active"
    },
    rejectedAt: {
        type: Date
    },
    paymentId: {
        type: String // To store transaction reference
    }
}, { timestamps: true });

const Subscription = mongoose.model("Subscription", subscriptionSchema);
module.exports = Subscription;
