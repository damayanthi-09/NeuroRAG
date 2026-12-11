const express = require("express");
const { getResult, getHistory } = require("../controllers/resultController");
const { askQuestion, getQuestions } = require("../controllers/questionController");
const { submitFeedback } = require("../controllers/feedbackController");
const { protect } = require("../middleware/authMiddleware");
const { askLimiter } = require("../middleware/rateLimiter");

const router = express.Router();

router.get("/history", protect, getHistory);
router.get("/results/:id", protect, getResult);
router.post("/results/:id/ask", protect, askLimiter, askQuestion);
router.get("/results/:id/questions", protect, getQuestions);
router.post("/results/:id/feedback", protect, submitFeedback);

module.exports = router;