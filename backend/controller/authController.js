const bcrypt = require("bcrypt");
const JWT = require("jsonwebtoken");
const User = require("../models/user");
const { publicAccount } = require("../utils/account");

const registerUser = async (req, res) => {
    const { name, email, password, age } = req.body || {};
    const normalizedEmail = String(email || "").trim().toLowerCase();
    const normalizedName = String(name || "").trim();
    const numericAge = Number(age);

    if (!normalizedName || !normalizedEmail || !password || age === undefined) {
        return res.status(400).json({ success: false, message: "Name, email, password and age are required" });
    }
    if (normalizedName.length < 3) {
        return res.status(400).json({ success: false, message: "Name must contain at least 3 characters" });
    }
    if (!/^\S+@\S+\.\S+$/.test(normalizedEmail)) {
        return res.status(400).json({ success: false, message: "A valid email is required" });
    }
    if (String(password).length < 8) {
        return res.status(400).json({ success: false, message: "Password must contain at least 8 characters" });
    }
    if (!Number.isInteger(numericAge) || numericAge < 18) {
        return res.status(400).json({ success: false, message: "Age must be an integer of at least 18" });
    }

    const existingUser = await User.findOne({ email: normalizedEmail }).select("_id").lean();
    if (existingUser) {
        return res.status(409).json({ success: false, message: "An account with this email already exists" });
    }

    const passwordHash = await bcrypt.hash(String(password), 12);
    const user = await User.create({
        name: normalizedName,
        email: normalizedEmail,
        password: passwordHash,
        age: numericAge,
        role: "user",
    });

    return res.status(201).json({
        success: true,
        message: "User account created successfully",
        data: publicAccount(user),
    });
};

const loginuser = async (req, res) => {
    const { email, password } = req.body || {};
    const normalizedEmail = String(email || "").trim().toLowerCase();

    if (!normalizedEmail || !password) {
        return res.status(400).json({ success: false, message: "Email and password are required" });
    }

    const user = await User.findOne({ email: normalizedEmail }).select("+password");
    if (!user || !(await bcrypt.compare(String(password), user.password))) {
        return res.status(401).json({ success: false, message: "Invalid email or password" });
    }
    if (!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET is not configured");
    }

    const token = JWT.sign(
        { id: String(user._id), role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES || "1d" }
    );

    return res.status(200).json({
        success: true,
        message: "Login success",
        token,
        data: publicAccount(user),
    });
};

module.exports = { registerUser, loginuser };
