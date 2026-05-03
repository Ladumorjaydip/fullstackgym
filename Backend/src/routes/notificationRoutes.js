const express = require("express");
const router = express.Router();
const Notification = require("../Model/Notification");
const { protect } = require("../middleware/authMiddleware");

// Get all notifications for the logged-in user
router.get("/:recipientId", protect, async (req, res) => {
    try {
        // Users can only fetch their own notifications
        if (req.params.recipientId !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ error: "Not authorized to view these notifications" });
        }

        const notifications = await Notification.find({ recipient: req.params.recipientId })
            .sort({ createdAt: -1 });
        res.status(200).json(notifications);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Mark notification as read
router.patch("/read/:id", protect, async (req, res) => {
    try {
        // First check the notification belongs to the current user
        const notification = await Notification.findById(req.params.id);
        if (!notification) {
            return res.status(404).json({ error: "Notification not found" });
        }
        if (notification.recipient.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
            return res.status(403).json({ error: "Not authorized to update this notification" });
        }

        notification.isRead = true;
        await notification.save();
        res.status(200).json(notification);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Create a notification (Internal use — only admin/owner/system)
router.post("/create", protect, async (req, res) => {
    try {
        // Only admin or owner can manually create notifications
        if (req.user.role !== 'admin' && req.user.role !== 'owner') {
            return res.status(403).json({ error: "Only admins or owners can create notifications" });
        }

        const newNotification = new Notification(req.body);
        const savedNotification = await newNotification.save();
        res.status(201).json(savedNotification);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

module.exports = router;
