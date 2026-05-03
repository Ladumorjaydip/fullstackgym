const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true
    },
    password: {
        type: String,
        required: true
    },
    phone: {
        type: String,
        required: true
    },
    role: {
        type: String,
        enum: ["member", "admin", "trainer", "owner"],
        default: "member"
    },
    membershipPlan: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Plan"
    },
    tokens: [{
        token: {
            type: String,
            required: true
        }
    }],
    createdAt: {
        type: Date,
        default: Date.now
    }
});

// Generate Token
userSchema.methods.generateToken = async function() {
    try {
        const token = jwt.sign(
            { _id: this._id, role: this.role },
            process.env.SECRET_KEY,
            { expiresIn: '7d' }
        );
        this.tokens = this.tokens.concat({ token: token });
        await this.save();
        return token;
    } catch (error) {
        console.log("Token generation error: " + error);
    }
};

// Password Hashing before saving
userSchema.pre("save", async function(next) {
    if (this.isModified("password")) {
        this.password = await bcrypt.hash(this.password, 10);
    }
    next();
});

const User = mongoose.model("User", userSchema);
module.exports = User;
