const mongoose = require("mongoose");

const questionSchema = new mongoose.Schema(
  {
    resultId: { type: mongoose.Schema.Types.ObjectId, ref: "Result", required: true, index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    text: { type: String, required: true, trim: true, maxlength: 2000 },
    language: { type: String, default: "en" },
    answer: String,
  },
  { timestamps: true }
);

module.exports = mongoose.model("Question", questionSchema);