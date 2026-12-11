const bcrypt = require("bcrypt");
const crypto = require("crypto");
const mongoose = require("mongoose");
const { PutObjectCommand, GetObjectCommand } = require("@aws-sdk/client-s3");
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner");
const User = require("../models/user");
const s3 = require("../config/s3");
const { publicAccount } = require("../utils/account");

const getusers = async (req, res) => {
    const users = await User.find()
        .select("_id name email age role createdAt updatedAt")
        .sort({ createdAt: -1 })
        .limit(500)
        .lean();

    return res.status(200).json({
        success: true,
        message: "Data fetched",
        data: users.map(publicAccount),
    });
};

const getuserbyId = async (req, res) => {
    const user = await User.findById(req.user.id).select("-password").lean();
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    return res.status(200).json({
        success: true,
        message: "Data fetched successfully",
        data: publicAccount(user),
    });
};

const updateuserprofile = async (req, res) => {
    const requestedId = req.body?.id ? String(req.body.id) : req.user.id;
    if (requestedId !== req.user.id && req.user.role !== "admin") {
        return res.status(403).json({ success: false, message: "You can update only your own profile" });
    }
    if (!mongoose.Types.ObjectId.isValid(requestedId)) {
        return res.status(400).json({ success: false, message: "Invalid User id" });
    }

    const update = {};
    if (req.body?.name !== undefined) update.name = String(req.body.name).trim();
    if (req.body?.email !== undefined) update.email = String(req.body.email).trim().toLowerCase();
    if (req.body?.age !== undefined) update.age = Number(req.body.age);

    if (!Object.keys(update).length) {
        return res.status(400).json({ success: false, message: "No valid profile fields provided" });
    }

    const updatedUser = await User.findByIdAndUpdate(requestedId, update, {
        new: true,
        runValidators: true,
    }).select("-password").lean();

    if (!updatedUser) return res.status(404).json({ success: false, message: "User not found" });

    return res.status(200).json({
        success: true,
        message: "Profile updated",
        data: publicAccount(updatedUser),
    });
};

const changePassword = async (req, res) => {
    const { currentPassword, newPassword } = req.body || {};
    if (!currentPassword || !newPassword) {
        return res.status(400).json({ success: false, message: "Current and new passwords are required" });
    }
    if (String(newPassword).length < 8) {
        return res.status(400).json({ success: false, message: "New password must contain at least 8 characters" });
    }

    const user = await User.findById(req.user.id).select("+password");
    if (!user || !(await bcrypt.compare(String(currentPassword), user.password))) {
        return res.status(401).json({ success: false, message: "Current password is incorrect" });
    }

    user.password = await bcrypt.hash(String(newPassword), 12);
    await user.save();
    return res.status(200).json({ success: true, message: "Password changed successfully" });
};

const updateUserRole = async (req, res) => {
    const { role } = req.body || {};
    const targetId = String(req.params.id || "");
    if (!mongoose.Types.ObjectId.isValid(targetId)) {
        return res.status(400).json({ success: false, message: "Invalid User id" });
    }
    if (!["user", "admin"].includes(role)) {
        return res.status(400).json({ success: false, message: "Role must be user or admin" });
    }
    if (targetId === req.user.id) {
        return res.status(400).json({ success: false, message: "You cannot change your own role" });
    }

    const target = await User.findById(targetId).select("_id role");
    if (!target) return res.status(404).json({ success: false, message: "User not found" });

    if (target.role === "admin" && role === "user" && await User.countDocuments({ role: "admin" }) <= 1) {
        return res.status(409).json({ success: false, message: "The last Admin cannot be demoted" });
    }

    target.role = role;
    await target.save();
    const updated = await User.findById(targetId).select("-password").lean();
    return res.status(200).json({ success: true, message: "User role updated", data: publicAccount(updated) });
};

const uploadProfilePhoto = async (req, res, next) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, message: "Please upload an image" });
        }

        const fileExtension = req.file.mimetype.split("/")[1];
        const fileName = `profile-photos/${req.user.id}/${crypto.randomUUID()}.${fileExtension}`;
        const command = new PutObjectCommand({
            Bucket: process.env.AWS_S3_BUCKET_NAME,
            Key: fileName,
            Body: req.file.buffer,
            ContentType: req.file.mimetype,
        });

        await s3.send(command);
        const updatedUser = await User.findByIdAndUpdate(
            req.user.id,
            { profilePhotokey: fileName },
            { new: true }
        ).select("_id").lean();

        if (!updatedUser) return res.status(404).json({ success: false, message: "User not found" });
        return res.status(200).json({ success: true, message: "Profile photo uploaded successfully" });
    } catch (error) {
        return next(error);
    }
};

const getProfilePhoto = async (req, res) => {
    const user = await User.findById(req.user.id).select("profilePhotokey").lean();
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    if (!user.profilePhotokey) return res.status(404).json({ success: false, message: "Profile photo not found" });

    const command = new GetObjectCommand({
        Bucket: process.env.AWS_S3_BUCKET_NAME,
        Key: user.profilePhotokey,
    });
    const imageUrl = await getSignedUrl(s3, command, { expiresIn: 3600 });
    return res.status(200).json({ success: true, imageUrl });
};

module.exports = {
    getusers,
    getuserbyId,
    updateuserprofile,
    changePassword,
    updateUserRole,
    uploadProfilePhoto,
    getProfilePhoto,
};
