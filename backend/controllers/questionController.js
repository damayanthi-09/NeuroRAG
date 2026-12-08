const mongoose = require("mongoose");
const axios = require("axios");
const Result = require("../models/Result");
const Question = require("../models/Question");

const sendError = (res, status, code, message) =>
  res.status(status).json({ success: false, code, message });

const findOwnedResult = async (id, userId) => {
  if (!mongoose.isValidObjectId(id)) return null;
  return Result.findOne({ _id: id, userId });
};

exports.askQuestion = async (req, res) => {
  try {
    const raw = req.body.question ?? req.body.text;
    const text = typeof raw === "string" ? raw.trim() : "";
    const language =
      typeof req.body.language === "string" && req.body.language.trim()
        ? req.body.language.trim().slice(0, 10)
        : "en";

    if (!text) {
      return sendError(res, 400, "MISSING_FIELDS", "Please type a question.");
    }
    if (text.length > 2000) {
      return sendError(res, 400, "QUESTION_TOO_LONG", "Question must be 2000 characters or fewer.");
    }

    const result = await findOwnedResult(req.params.id, req.user._id);
    if (!result) {
      return sendError(res, 404, "RESULT_NOT_FOUND", "Result not found.");
    }

    const retrieved = result.retrieved.map((r) => ({
      rank: r.rank,
      sentence: r.sentence,
      score: r.score,
      domain: r.domain,
    }));

    const baseUrl = process.env.FASTAPI_URL || "http://localhost:8000";
    let ai;
    try {
      const response = await axios.post(
        `${baseUrl}/api/answer`,
        { question: text, retrieved },
        { timeout: 60000 }
      );
      ai = response.data;
    } catch (err) {
      if (err.response && err.response.status === 422) {
        return sendError(res, 422, "INVALID_QUESTION", "The question could not be processed.");
      }
      if (err.response) {
        return sendError(res, 502, "AI_SERVICE_ERROR", "The AI service had a problem. Please try again.");
      }
      return sendError(res, 503, "AI_SERVICE_UNAVAILABLE", "The AI service is not reachable right now.");
    }

    const answer = typeof ai === "string" ? ai : ai && ai.answer;
    if (!answer) {
      return sendError(res, 502, "AI_SERVICE_ERROR", "The AI service returned no answer.");
    }

    const saved = await Question.create({
      resultId: result._id,
      userId: req.user._id,
      text,
      language,
      answer,
    });

    return res.status(201).json({
      success: true,
      questionId: saved._id,
      resultId: result._id,
      question: saved.text,
      language: saved.language,
      answer: saved.answer,
      created_at: saved.createdAt,
    });
  } catch (error) {
    console.error("Ask error:", error.message);
    return sendError(res, 500, "SERVER_ERROR", "Something went wrong. Please try again.");
  }
};

exports.getQuestions = async (req, res) => {
  try {
    const result = await findOwnedResult(req.params.id, req.user._id);
    if (!result) {
      return sendError(res, 404, "RESULT_NOT_FOUND", "Result not found.");
    }

    const questions = await Question.find({ resultId: result._id }).sort({ createdAt: 1 });

    return res.status(200).json({
      success: true,
      resultId: result._id,
      items: questions.map((q) => ({
        questionId: q._id,
        question: q.text,
        language: q.language,
        answer: q.answer,
        created_at: q.createdAt,
      })),
    });
  } catch (error) {
    console.error("Get questions error:", error.message);
    return sendError(res, 500, "SERVER_ERROR", "Something went wrong. Please try again.");
  }
};