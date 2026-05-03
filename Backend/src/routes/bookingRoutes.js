const express = require("express");
const router = express.Router();
const Booking = require("../Model/Booking");
const Notification = require("../Model/Notification");
const User = require("../Model/User");
const Trainer = require("../Model/Trainer");
const { protect } = require("../middleware/authMiddleware");

// Create a new booking (Customer initiates payment)
router.post("/create", protect, async (req, res) => {
    try {
        const { trainerId, amount } = req.body;
        const customerId = req.user._id; // Use authenticated user, not body param
        
        // Expiry set to 1 hour for testing
        const expiresAt = new Date(Date.now() + 1 * 60 * 60 * 1000);

        const booking = new Booking({
            customer: customerId,
            trainer: trainerId,
            amount,
            expiresAt
        });

        const savedBooking = await booking.save();

        // Notify Trainer
        const notification = new Notification({
            recipient: trainerId,
            recipientModel: 'Trainer',
            senderName: req.user.name,
            message: `New payment request of ₹${amount} received. Please accept within 1 hour.`,
            type: 'PAYMENT_REQUEST'
        });
        await notification.save();

        res.status(201).json(savedBooking);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Update booking status (Trainer accepts/rejects)
router.patch("/status/:id", protect, async (req, res) => {
    try {
        const { status } = req.body;

        // Validate status input
        const allowedStatuses = ['ACCEPTED', 'REJECTED'];
        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({ error: "Invalid status. Must be ACCEPTED or REJECTED." });
        }

        const booking = await Booking.findById(req.params.id)
            .populate('trainer')
            .populate('customer');

        if (!booking) return res.status(404).json({ error: "Booking not found" });

        // Authorization: only the assigned trainer or admin/owner can update status
        const isTrainer = req.user.role === 'trainer';
        if (isTrainer) {
            const trainerProfile = await Trainer.findOne({ user: req.user._id });
            if (!trainerProfile || booking.trainer._id.toString() !== trainerProfile._id.toString()) {
                return res.status(403).json({ error: "Not authorized to update this booking" });
            }
        } else if (req.user.role !== 'admin' && req.user.role !== 'owner') {
            return res.status(403).json({ error: "Not authorized to update booking status" });
        }

        // Check for timeout if still pending
        if (booking.status === 'PENDING' && new Date() > booking.expiresAt) {
            booking.status = 'TIMED_OUT';
        } else {
            booking.status = status;
        }

        if (status === 'ACCEPTED') {
            booking.acceptedAt = new Date();
        }

        await booking.save();

        // Notify Customer
        const notification = new Notification({
            recipient: booking.customer._id,
            recipientModel: 'User',
            senderName: booking.trainer.name,
            message: `Your payment of ₹${booking.amount} has been ${status.toLowerCase()} by the trainer.`,
            type: status === 'ACCEPTED' ? 'PAYMENT_ACCEPTED' : 'PAYMENT_REJECTED'
        });
        await notification.save();

        res.status(200).json(booking);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get bills/bookings for the current user
router.get("/user/:userId", protect, async (req, res) => {
    try {
        // Users can only view their own bookings, admins/owners can view any
        if (req.params.userId !== req.user._id.toString() && req.user.role !== 'admin' && req.user.role !== 'owner') {
            return res.status(403).json({ error: "Not authorized to view these bookings" });
        }

        const bookings = await Booking.find({ customer: req.params.userId })
            .populate('trainer')
            .populate('customer', 'name email phone')
            .sort({ createdAt: -1 });
        res.status(200).json(bookings);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get bills/bookings for a trainer
router.get("/trainer/:trainerId", protect, async (req, res) => {
    try {
        // Only the trainer themselves or admin/owner can view
        if (req.user.role === 'trainer') {
            const trainerProfile = await Trainer.findOne({ user: req.user._id });
            if (!trainerProfile || req.params.trainerId !== trainerProfile._id.toString()) {
                return res.status(403).json({ error: "Not authorized to view these bookings" });
            }
        } else if (req.user.role !== 'admin' && req.user.role !== 'owner') {
            return res.status(403).json({ error: "Not authorized to view trainer bookings" });
        }

        const bookings = await Booking.find({ trainer: req.params.trainerId })
            .populate('customer')
            .sort({ createdAt: -1 });
        res.status(200).json(bookings);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get bookings for the currently logged-in trainer
router.get("/my-bookings", protect, async (req, res) => {
    try {
        if (req.user.role !== 'trainer') {
            return res.status(403).json({ error: "Only trainers can access their own bookings" });
        }

        // Find the trainer profile linked to this user (try ID then email)
        let trainer = await Trainer.findOne({ user: req.user._id });
        if (!trainer) {
            trainer = await Trainer.findOne({ email: req.user.email });
            if (trainer && !trainer.user) {
                trainer.user = req.user._id;
                await trainer.save();
            }
        }

        if (!trainer) {
            return res.status(404).json({ error: "Trainer profile not found" });
        }

        const bookings = await Booking.find({ trainer: trainer._id })
            .populate('customer', 'name email phone')
            .populate('trainer')
            .sort({ createdAt: -1 });

        res.status(200).json(bookings);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
