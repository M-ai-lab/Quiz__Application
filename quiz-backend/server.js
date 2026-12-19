const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

const connectDB = require("./config/database");

// Import routes
const authRoutes = require("./routes/authRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const questionRoutes = require("./routes/questionRoutes");
const quizRoutes = require("./routes/quizRoutes");
const resultRoutes = require("./routes/resultRoutes");
const leaderboardRoutes = require("./routes/leaderboardRoutes");
const bookmarkRoutes = require("./routes/bookmarkRoutes");

const app = express();

// CORS configuration
const allowedOrigins = (
    process.env.FRONTEND_URL ||
    "http://localhost:5173,http://127.0.0.1:5173"
)
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

app.use(
    cors({
        origin: (origin, callback) => {
            if (!origin || allowedOrigins.includes(origin)) {
                return callback(null, true);
            }

            return callback(new Error("Origin not allowed by CORS"));
        },
        methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
        allowedHeaders: ["Content-Type", "Authorization"]
    })
);

// Body parsing middleware
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/questions", questionRoutes);
app.use("/api/quizzes", quizRoutes);
app.use("/api/results", resultRoutes);
app.use("/api/leaderboard", leaderboardRoutes);
app.use("/api/bookmarks", bookmarkRoutes);

// Home route
app.get("/", (req, res) => {
    return res.status(200).json({
        message: "SSM Quiz Backend is running successfully!",
        status: "OK"
    });
});

// Health check
app.get("/api/health", (req, res) => {
    const databaseConnected = mongoose.connection.readyState === 1;

    return res.status(databaseConnected ? 200 : 503).json({
        server: "Running",
        database: databaseConnected ? "Connected" : "Disconnected"
    });
});

// Unknown route handler
app.use((req, res) => {
    return res.status(404).json({
        message: "API route not found"
    });
});

// Global error handler
app.use((err, req, res, next) => {
    console.error("Server Error:", err.message);

    const statusCode =
        err.message === "Origin not allowed by CORS"
            ? 403
            : (err.statusCode || err.status || 500);

    return res.status(statusCode).json({
        message:
            statusCode === 403
                ? "Request origin is not allowed"
                : statusCode === 400
                    ? "Invalid request data"
                    : "Internal Server Error"
    });
});

// Start server after database connection
const startServer = async () => {
    try {
        await connectDB();

        const PORT = process.env.PORT || 5000;

        app.listen(PORT, () => {
            console.log("--------------------------------");
            console.log("SSM QUIZ BACKEND");
            console.log("--------------------------------");
            console.log("MongoDB: Connected");
            console.log(`Server: http://localhost:${PORT}`);
            console.log("Authentication APIs: Active");
            console.log("Category APIs: Active");
            console.log("Question APIs: Active");
            console.log("Quiz APIs: Active");
            console.log("Result APIs: Active");
            console.log("Leaderboard APIs: Active");
            console.log("Bookmark APIs: Active");
            console.log("--------------------------------");
        });
    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

if (require.main === module) {
    startServer();
}

module.exports = {
    app,
    startServer
};