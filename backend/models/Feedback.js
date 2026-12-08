const mongoose = require("mongoose");

const feedbackSchema = new mongoose.Schema(
  {
    resultId: { type: mongoose.Schema.Types.ObjectId, ref: "Result", required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    helpful: { type: Boolean, required: true },
    comment: { type: String, trim: true, maxlength: 1000 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Feedback", feedbackSchema);