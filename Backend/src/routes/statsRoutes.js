const express = require("express");
const router = express.Router();
const { getDashboardStats } = require("../controllers/statsController");
const { protect, ownerOrAdmin } = require("../middleware/authMiddleware");

router.get("/dashboard", protect, getDashboardStats);

module.exports = router;
