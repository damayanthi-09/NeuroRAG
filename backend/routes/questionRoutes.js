
const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const {
  askQuestion,
  getQuestions,
} = require("../controllers/questionController");

const router = express.Router();

// All question routes require authentication
router.use(protect);

// Ask a question about a result
router.post("/results/:id/questions", askQuestion);

// Get question history for a result
router.get("/results/:id/questions", getQuestions);

module.exports = router;
