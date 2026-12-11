const jwt = require("jsonwebtoken");
const User = require("../models/user");

const authmiddleware = async (req, res, next) => {
    try {
        const authorization = req.headers.authorization || "";
        if (!authorization.startsWith("Bearer ")) {
            return res.status(401).json({ success: false, message: "Authentication token required" });
        }

        const token = authorization.slice("Bearer ".length).trim();
        if (!token) {
            return res.status(401).json({ success: false, message: "Authentication token required" });
        }

        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET is not configured");
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.id).select("_id role").lean();

        if (!user || !["user", "admin"].includes(user.role)) {
            return res.status(401).json({ success: false, message: "Account is not authorized" });
        }

        req.user = { id: String(user._id), role: user.role };
        return next();
    } catch (error) {
        if (error.name === "TokenExpiredError" || error.name === "JsonWebTokenError") {
            return res.status(401).json({ success: false, message: "Invalid or expired authentication token" });
        }
        return next(error);
    }
};

module.exports = authmiddleware;
