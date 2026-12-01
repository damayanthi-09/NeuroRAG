const mongoose = require("mongoose");

const signalSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
  originalName: { type: String, required: true, trim: true },
  format: { type: String, enum: ["npy", "csv"], required: true },
  channels: { type: Number },
  samples: { type: Number },
  storagePath: { type: String, required: true },
  uploadedAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Signal", signalSchema);