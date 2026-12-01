const express = require("express");
const { deleteAccount } = require("../controllers/accountController");
const { protect } = require("../middleware/authMiddleware");
const { loginLimiter } = require("../middleware/rateLimiter");

const router = express.Router();

router.delete("/account", protect, loginLimiter, deleteAccount);

module.exports = router;