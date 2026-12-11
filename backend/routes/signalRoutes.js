const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");
const { analyze } = require("../controllers/signalController");
const { protect } = require("../middleware/authMiddleware");
const { analyzeLimiter } = require("../middleware/rateLimiter");

const uploadDir = path.join(__dirname, "..", "uploads");
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) =>
    cb(null, crypto.randomBytes(16).toString("hex") + path.extname(file.originalname).toLowerCase()),
});

const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50 MB
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ext === ".npy" || ext === ".csv") return cb(null, true);
    const err = new Error("Only .npy and .csv files are allowed.");
    err.code = "INVALID_FORMAT";
    cb(err);
  },
});

const handleUpload = (req, res, next) =>
  upload.single("file")(req, res, (err) => {
    if (!err) return next();
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(413).json({ success: false, code: "TOO_LARGE", message: "File is larger than 50 MB." });
    }
    if (err.code === "INVALID_FORMAT") {
      return res.status(400).json({ success: false, code: "INVALID_FORMAT", message: err.message });
    }
    return res.status(400).json({ success: false, code: "UPLOAD_ERROR", message: "Could not read the uploaded file." });
  });

const router = express.Router();

router.post("/analyze", protect, analyzeLimiter, handleUpload, analyze);

module.exports = router;