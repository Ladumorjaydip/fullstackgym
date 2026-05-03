const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema({
    customer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    trainer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Trainer",
        required: true
    },
    amount: {
        type: Number,
        required: true
    },
    status: {
        type: String,
        enum: ["PENDING", "ACCEPTED", "REJECTED", "TIMED_OUT"],
        default: "PENDING"
    },
    paymentId: {
        type: String,
        unique: true,
        default: () => "BILL-" + Math.random().toString(36).substr(2, 9).toUpperCase()
    },
    expiresAt: {
        type: Date,
        required: true
    },
    acceptedAt: Date,
    createdAt: {
        type: Date,
        default: Date.now
    }
});

const Booking = mongoose.model("Booking", bookingSchema);
module.exports = Booking;
