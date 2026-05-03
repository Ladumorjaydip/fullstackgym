const express = require("express");
const router = express.Router();
const rateLimit = require("express-rate-limit");
const { 
    registerUser, 
    loginUser, 
    logoutUser,
    getUsers, 
    getOwners,
    updateUserProfile, 
    deleteUser, 
    updateUserByAdmin,
    adminAddUser
} = require("../controllers/userController");
const { protect, admin, ownerOrAdmin } = require("../middleware/authMiddleware");

// Rate limiter for login: max 5 attempts per 15 minutes per IP
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5,
    message: { message: "Too many login attempts. Please try again after 15 minutes." },
    standardHeaders: true,
    legacyHeaders: false,
});

router.post("/register", registerUser);
router.post("/login", loginLimiter, loginUser);
router.post("/logout", protect, logoutUser);
router.get("/", protect, ownerOrAdmin, getUsers);
router.get("/owners", protect, admin, getOwners);
router.put("/profile", protect, updateUserProfile);

// Admin exclusive creation
router.post("/admin/add", protect, ownerOrAdmin, adminAddUser);

router.route("/:id")
    .delete(protect, ownerOrAdmin, deleteUser)
    .put(protect, ownerOrAdmin, updateUserByAdmin);

module.exports = router;
