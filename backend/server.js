require("dotenv").config();
require("dns").setServers(["8.8.8.8", "8.8.4.4"]);
const authRoutes = require("./routes/authRoutes");
const connectDB = require("./config/db");
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");
const signalRoutes = require("./routes/signalRoutes");
const resultRoutes = require("./routes/resultRoutes");
const researchRoutes = require("./routes/researchRoutes");
const { researchDir } = require("./controllers/researchController");
const accountRoutes = require("./routes/accountRoutes");
const questionRoutes = require("./routes/questionRoutes");

const app = express();
app.set("trust proxy", 1);

// Security middleware
app.use(helmet());

// Middleware
app.use(cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true
}));

app.use(express.json({ limit: "100kb" }));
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
app.use("/api", resultRoutes);
app.use(
  "/api/research-assets",
  express.static(researchDir(), {
    setHeaders: (res) => res.setHeader("Cross-Origin-Resource-Policy", "cross-origin"),
  })
);
app.use("/api", researchRoutes);
app.use("/api", accountRoutes);
app.use("/api", questionRoutes);



// Server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, "0.0.0.0", () => {
            console.log(`NeuroRAG backend running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Server startup failed:", error);
        process.exit(1);
    }
};

startServer();
