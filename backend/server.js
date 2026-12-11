const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const limiter = require("./middleware/ratelimitmiddleware");
const errorMiddleware = require("./middleware/errorhandlingmiddleware");

dotenv.config();

const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const adminRoutes = require("./routes/adminRoutes");
const teamRoutes = require("./routes/teamRoutes");
const projectRoutes = require("./routes/projectRoutes");
const taskRoutes = require("./routes/taskRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");

const app = express();
const allowedOrigins = [
    "http://localhost:5173",
    "https://group-projects-eta.vercel.app",
    "https://group-projects-m66l.vercel.app",
    process.env.FRONTEND_ORIGIN,
].filter(Boolean);

app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
        return callback(new Error("Origin is not allowed"));
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
}));
app.use(express.json({ limit: "1mb" }));
app.use(limiter);

app.use("/api/auth", authRoutes);
app.use("/api/users", authRoutes); // Legacy authentication path.
app.use("/api/users", userRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/teams", teamRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/tasks", taskRoutes);
app.use("/api/dashboard", dashboardRoutes);

app.use(errorMiddleware);

const startServer = async () => {
    try {
        await connectDB();
        app.listen(5001, "0.0.0.0", () => {
            console.log("Server is running on port 5001");
        });
    } catch (error) {
        console.error("MongoDB connection failed");
        process.exit(1);
    }
};

startServer();
