const { onlyStrings } = require("../middleware/validateBody");
const express = require("express");
const {
  register,
  verifyOtp,
  resendOtp,
  login,
  logout,
  getMe,
  forgotPassword,
  resetPassword,
} = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");
const { loginLimiter, otpLimiter } = require("../middleware/rateLimiter");

const router = express.Router();
router.use(onlyStrings("name", "email", "password", "newPassword"));

router.post("/register", otpLimiter, register);
router.post("/verify-otp", otpLimiter, verifyOtp);
router.post("/resend-otp", otpLimiter, resendOtp);
router.post("/login", loginLimiter, login);
router.post("/logout", logout);
router.get("/me", protect, getMe);
router.post("/forgot-password", otpLimiter, forgotPassword);
router.post("/reset-password", otpLimiter, resetPassword);

module.exports = router;