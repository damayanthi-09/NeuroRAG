const rateLimit = require("express-rate-limit");

const isTest = process.env.NODE_ENV === "test";

const makeLimiter = (limit, message) =>
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: isTest ? 1000 : limit,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) =>
      res.status(429).json({
        success: false,
        code: "RATE_LIMITED",
        message,
      }),
  });

// Production limits remain unchanged.
const loginLimiter = makeLimiter(
  10,
  "Too many login attempts. Please try again in 15 minutes."
);

const otpLimiter = makeLimiter(
  20,
  "Too many requests. Please try again in 15 minutes."
);

const askLimiter = makeLimiter(
  30,
  "Too many questions. Please try again in 15 minutes."
);

const analyzeLimiter = makeLimiter(
  20,
  "Too many uploads. Please try again in 15 minutes."
);

module.exports = { loginLimiter, otpLimiter, askLimiter, analyzeLimiter };
