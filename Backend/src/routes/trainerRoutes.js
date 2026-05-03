const express = require("express");
const router = express.Router();
const { getTrainers, createTrainer, updateTrainer, deleteTrainer } = require("../controllers/trainerController");
const { protect, ownerOrAdmin } = require("../middleware/authMiddleware");

router.route("/")
    .get(getTrainers)
    .post(protect, ownerOrAdmin, createTrainer);

router.route("/:id")
    .put(protect, ownerOrAdmin, updateTrainer)
    .delete(protect, ownerOrAdmin, deleteTrainer);

module.exports = router;
