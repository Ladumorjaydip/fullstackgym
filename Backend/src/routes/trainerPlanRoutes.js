const express = require("express");
const router = express.Router();
const { 
    createTrainerPlan, 
    getTrainerPlans, 
    getPlansByTrainer, 
    getMyTrainerPlans, 
    updateTrainerPlan, 
    deleteTrainerPlan 
} = require("../controllers/trainerPlanController");
const { protect } = require("../middleware/authMiddleware");

router.route("/")
    .post(protect, createTrainerPlan)
    .get(getTrainerPlans);

router.get("/my", protect, getMyTrainerPlans);
router.get("/trainer/:trainerId", getPlansByTrainer);

router.route("/:id")
    .put(protect, updateTrainerPlan)
    .delete(protect, deleteTrainerPlan);

module.exports = router;
