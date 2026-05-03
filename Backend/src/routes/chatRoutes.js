const express = require("express");
const router = express.Router();
const rateLimit = require("express-rate-limit");
const { ownerTrainerChat, memberChat } = require("../controllers/chatController");
const { protect } = require("../middleware/authMiddleware");

// Rate limiter: max 15 chat requests per minute per IP
const chatLimiter = rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 15,
    message: { message: "Too many requests. Please wait a moment before asking again." },
    standardHeaders: true,
    legacyHeaders: false,
});

// POST /api/chat/revenue  → Owner / Trainer / Admin bot
router.post("/revenue", protect, chatLimiter, ownerTrainerChat);

// POST /api/chat/fitbot   → Member wellness bot (rate limited to prevent API abuse)
router.post("/fitbot", chatLimiter, memberChat);

module.exports = router;
