const errorMiddleware = (error, req, res, next) => {
    if (res.headersSent) return next(error);

    if (error.name === "ValidationError") {
        return res.status(400).json({ success: false, message: "Validation failed" });
    }

    if (error.name === "CastError") {
        return res.status(400).json({ success: false, message: "Invalid identifier" });
    }

    if (error.code === 11000) {
        return res.status(409).json({ success: false, message: "A record with those unique fields already exists" });
    }

    const statusCode = Number.isInteger(error.statusCode) ? error.statusCode : 500;
    return res.status(statusCode).json({
        success: false,
        message: statusCode >= 500 ? "Internal server error" : (error.message || "Request failed"),
    });
};

module.exports = errorMiddleware;
