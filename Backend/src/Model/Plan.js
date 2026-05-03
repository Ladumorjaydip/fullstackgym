const mongoose = require("mongoose");

const planSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    duration: {
        type: String, // e.g., "1 month", "6 months", "1 year"
        required: true
    },
    durationDays: {
        type: Number,
        required: true,
        default: 30
    },
    price: {
        type: Number,
        required: true
    },
    features: [{
        type: String
    }],
    videoUrl: {
        type: String,
        default: ""
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

const Plan = mongoose.model("Plan", planSchema);
module.exports = Plan;
