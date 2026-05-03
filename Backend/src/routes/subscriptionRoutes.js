const express = require("express");
const router = express.Router();
const { 
    createSubscription, 
    getMySubscriptions, 
    getTrainerMembers,
    getAllSubscriptions,
    rejectSubscription,
    acceptSubscription,
    deleteSubscription
} = require("../controllers/subscriptionController");
const { protect, ownerOrAdmin } = require("../middleware/authMiddleware");

router.post("/subscribe", protect, createSubscription);
router.get("/my", protect, getMySubscriptions);
router.get("/my-members", protect, getTrainerMembers);
router.get("/all", protect, ownerOrAdmin, getAllSubscriptions);
router.put("/reject/:id", protect, rejectSubscription);
router.put("/accept/:id", protect, ownerOrAdmin, acceptSubscription);
router.delete("/:id", protect, ownerOrAdmin, deleteSubscription);

module.exports = router;
