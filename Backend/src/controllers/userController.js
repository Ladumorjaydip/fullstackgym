const asyncHandler = require("express-async-handler");
const User = require("../Model/User");
const bcrypt = require("bcryptjs");

const isProduction = process.env.NODE_ENV === 'production';

// Cookie options
const cookieOptions = {
    httpOnly: true,
    secure: isProduction,
    sameSite: 'strict',
    expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days to match JWT
};

// @desc    Register a new user
// @route   POST /api/users/register
// @access  Public
const registerUser = asyncHandler(async (req, res) => {
    const { name, email, password, phone, role } = req.body;

    // Input validation
    if (!name || name.trim().length < 2) {
        res.status(400);
        throw new Error("Name must be at least 2 characters");
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        res.status(400);
        throw new Error("Please provide a valid email address");
    }
    if (!password || password.length < 6) {
        res.status(400);
        throw new Error("Password must be at least 6 characters");
    }
    if (!phone || !/^\d{10}$/.test(phone)) {
        res.status(400);
        throw new Error("Phone must be a 10-digit number");
    }

    const userExists = await User.findOne({ email });

    if (userExists) {
        res.status(400);
        throw new Error("User already exists");
    }

    const user = await User.create({
        name: name.trim(),
        email,
        password,
        phone,
        role: "member" // Force all public registrations to member role
    });

    if (user) {
        const token = await user.generateToken();
        res.cookie("jwtToken", token, cookieOptions);

        res.status(201).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            token: token,
        });
    } else {
        res.status(400);
        throw new Error("Invalid user data");
    }
});

// @desc    Authenticate a user
// @route   POST /api/users/login
// @access  Public
const loginUser = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        res.status(400);
        throw new Error("Email and password are required");
    }

    const user = await User.findOne({ email });

    if (user && (await bcrypt.compare(password, user.password))) {
        const token = await user.generateToken();
        res.cookie("jwtToken", token, cookieOptions);

        res.json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            token: token,
        });
    } else {
        res.status(401);
        throw new Error("Invalid email or password");
    }
});

// @desc    Logout user — invalidate token
// @route   POST /api/users/logout
// @access  Private
const logoutUser = asyncHandler(async (req, res) => {
    // Remove the current token from the user's tokens array
    const token = req.headers.authorization?.split(" ")[1];
    if (token) {
        await User.findByIdAndUpdate(req.user._id, {
            $pull: { tokens: { token } }
        });
    }
    res.clearCookie("jwtToken");
    res.json({ message: "Logged out successfully" });
});

// @desc    Get all users
// @route   GET /api/users
// @access  Private/Owner/Admin
const getUsers = asyncHandler(async (req, res) => {
    const users = await User.find({}).select("-password");
    res.json(users);
});

// @desc    Get all owners
// @route   GET /api/users/owners
// @access  Private/Admin
const getOwners = asyncHandler(async (req, res) => {
    const owners = await User.find({ role: "owner" }).select("-password");
    res.json(owners);
});

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
const updateUserProfile = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id);

    if (user) {
        user.name = req.body.name || user.name;
        user.email = req.body.email || user.email;
        user.phone = req.body.phone || user.phone;

        if (req.body.password) {
            if (req.body.password !== req.body.confirmPassword) {
                res.status(400);
                throw new Error("Passwords do not match");
            }
            user.password = req.body.password;
        }

        const updatedUser = await user.save();
        const token = await updatedUser.generateToken();

        res.json({
            _id: updatedUser._id,
            name: updatedUser.name,
            email: updatedUser.email,
            role: updatedUser.role,
            phone: updatedUser.phone,
            token: token,
        });
    } else {
        res.status(404);
        throw new Error("User not found");
    }
});

// @desc    Delete user
// @route   DELETE /api/users/:id
// @access  Private/Owner/Admin
const deleteUser = asyncHandler(async (req, res) => {
    // Prevent self-deletion
    if (req.params.id === req.user._id.toString()) {
        res.status(400);
        throw new Error("You cannot delete your own account");
    }

    const user = await User.findById(req.params.id);

    if (user) {
        if (user.role === 'admin' && req.user.role !== 'admin') {
            res.status(401);
            throw new Error("Only an admin can delete another admin");
        }
        await user.deleteOne();
        res.json({ message: "User removed" });
    } else {
        res.status(404);
        throw new Error("User not found");
    }
});

// @desc    Update user by admin/owner
// @route   PUT /api/users/:id
// @access  Private/Owner/Admin
const updateUserByAdmin = asyncHandler(async (req, res) => {
    const user = await User.findById(req.params.id);

    if (user) {
        user.name = req.body.name || user.name;
        user.email = req.body.email || user.email;
        user.phone = req.body.phone || user.phone;
        
        // Only admin can assign or change roles to 'owner' or 'admin'
        if (req.body.role && req.body.role !== user.role) {
            if (req.user.role !== 'admin') {
                res.status(401);
                throw new Error("Only an admin can change user roles");
            }
            user.role = req.body.role;
        }

        const updatedUser = await user.save();
        res.json({
            _id: updatedUser._id,
            name: updatedUser.name,
            email: updatedUser.email,
            role: updatedUser.role,
            phone: updatedUser.phone
        });
    } else {
        res.status(404);
        throw new Error("User not found");
    }
});

// @desc    Admin/Owner adds a new user
// @route   POST /api/users/admin/add
// @access  Private/Owner/Admin
const adminAddUser = asyncHandler(async (req, res) => {
    const { name, email, password, phone, role } = req.body;

    const userExists = await User.findOne({ email });

    if (userExists) {
        res.status(400);
        throw new Error("User already exists");
    }

    // Only Admin can create other Admins or Owners
    let finalRole = role || "member";
    if ((finalRole === 'admin' || finalRole === 'owner') && req.user.role !== 'admin') {
        res.status(401);
        throw new Error("Only an admin can assign 'Admin' or 'Owner' roles");
    }

    const user = await User.create({
        name,
        email,
        password,
        phone,
        role: finalRole
    });

    if (user) {
        res.status(201).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            phone: user.phone
        });
    } else {
        res.status(400);
        throw new Error("Invalid user data");
    }
});

module.exports = {
    registerUser,
    loginUser,
    logoutUser,
    getUsers,
    getOwners,
    updateUserProfile,
    deleteUser,
    updateUserByAdmin,
    adminAddUser
};
