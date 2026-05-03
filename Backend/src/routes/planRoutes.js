const express = require("express");
const router = express.Router();
const { getPlans, createPlan } = require("../controllers/planController");
const { protect, ownerOrAdmin } = require("../middleware/authMiddleware");

router.get("/", getPlans);
router.post("/", protect, ownerOrAdmin, createPlan);

module.exports = router;
