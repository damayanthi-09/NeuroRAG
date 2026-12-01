const mongoose = require("mongoose");

const retrievedSchema = new mongoose.Schema(
  {
    rank: Number,
    sentence: String,
    score: Number,
    domain: String,
  },
  { _id: false }
);

const resultSchema = new mongoose.Schema(
  {
    signalId: { type: mongoose.Schema.Types.ObjectId, ref: "Signal", required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    modelVersion: String,
    domain: { label: String, confidence: Number },
    sentiment: { label: String, confidence: Number }, // optional, if M2 adds it later
    retrieved: [retrievedSchema],
    scoreMargin: Number,
    isDemo: Boolean,
    confidenceWarning: String,
    warnings: [String],
    scopeNotice: String,
    refinedAnswer: String,
    answerConfidence: String,
    latencyMs: Number,
  },
  { timestamps: true }
);

module.exports = mongoose.model("Result", resultSchema);