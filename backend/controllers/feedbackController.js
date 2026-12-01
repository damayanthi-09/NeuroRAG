const mongoose = require("mongoose");
const Result = require("../models/Result");
const Feedback = require("../models/Feedback");

const sendError = (res, status, code, message) =>
  res.status(status).json({ success: false, code, message });

exports.submitFeedback = async (req, res) => {
  try {
    const { id } = req.params;
    let { helpful, comment } = req.body;

    if (helpful === "yes") helpful = true;
    if (helpful === "no") helpful = false;
    if (typeof helpful !== "boolean") {
      return sendError(res, 400, "MISSING_FIELDS", "Please say whether the result was helpful (true or false).");
    }

    const cleanComment = typeof comment === "string" ? comment.trim() : "";
    if (cleanComment.length > 1000) {
      return sendError(res, 400, "COMMENT_TOO_LONG", "Comment must be 1000 characters or fewer.");
    }

    if (!mongoose.isValidObjectId(id)) {
      return sendError(res, 404, "RESULT_NOT_FOUND", "Result not found.");
    }
    const result = await Result.findOne({ _id: id, userId: req.user._id });
    if (!result) {
      return sendError(res, 404, "RESULT_NOT_FOUND", "Result not found.");
    }

    // One feedback per user per result: sending again updates it
    const feedback = await Feedback.findOneAndUpdate(
      { resultId: result._id, userId: req.user._id },
      { helpful, comment: cleanComment },
      { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
    );

    return res.status(200).json({
      success: true,
      message: "Thank you for your feedback.",
      feedback: { helpful: feedback.helpful, comment: feedback.comment },
    });
  } catch (error) {
    console.error("Feedback error:", error.message);
    return sendError(res, 500, "SERVER_ERROR", "Something went wrong. Please try again.");
  }
};