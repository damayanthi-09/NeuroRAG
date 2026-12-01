const rateLimit = require("express-rate-limit");

const makeLimiter = (limit, message) =>
  rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) =>
      res.status(429).json({
        success: false,
        code: "RATE_LIMITED",
        message,
      }),
  });

// Login: 10 tries per 15 minutes per IP
const loginLimiter = makeLimiter(10, "Too many login attempts. Please try again in 15 minutes.");

// OTP, register and password reset routes: 20 requests per 15 minutes per IP
const otpLimiter = makeLimiter(20, "Too many requests. Please try again in 15 minutes.");
const askLimiter = makeLimiter(30, "Too many questions. Please try again in 15 minutes.");
const analyzeLimiter = makeLimiter(20, "Too many uploads. Please try again in 15 minutes.");

module.exports = { loginLimiter, otpLimiter, askLimiter, analyzeLimiter };

