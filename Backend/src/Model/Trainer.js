const mongoose = require("mongoose");

const trainerSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    specialization: {
        type: String,
        required: true
    },
    experience: {
        type: Number, // years
        required: true
    },
    phone: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },
    image: {
        type: String // URL to trainer image
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

const Trainer = mongoose.model("Trainer", trainerSchema);
module.exports = Trainer;
