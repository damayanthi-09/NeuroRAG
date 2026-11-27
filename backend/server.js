require("dns").setServers(["8.8.8.8", "8.8.4.4"]);
const authRoutes = require("./routes/authRoutes");
const connectDB = require("./config/db");
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");
const signalRoutes = require("./routes/signalRoutes");
require("dotenv").config();

const app = express();

// Security middleware
app.use(helmet());

// Middleware
app.use(cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Health check API
app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "NeuroRAG backend is running!",
        status: "OK"
    });
});

app.use("/api/auth", authRoutes);
app.use("/api/signals", signalRoutes);
// Server

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`NeuroRAG backend running on port ${PORT}`);
    });
};

startServer();
