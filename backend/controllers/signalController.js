const fs = require("fs");
const path = require("path");
const axios = require("axios");
const Signal = require("../models/Signal");
const Result = require("../models/Result");

const sendError = (res, status, code, message) =>
  res.status(status).json({ success: false, code, message });

const removeFile = (filePath) => fs.promises.unlink(filePath).catch(() => {});

const handleAiError = (res, err) => {
  if (err.response) {
    const status = err.response.status;
    const detail =
      typeof err.response.data?.detail === "string" ? err.response.data.detail : null;
    if (status === 400) {
      return sendError(res, 400, "INVALID_FILE", detail || "The file is empty or invalid.");
    }
    if (status === 422) {
      return sendError(res, 422, "INVALID_EEG", detail || "The file format or EEG shape is not valid.");
    }
    return sendError(res, 502, "AI_SERVICE_ERROR", "The AI service had a problem. Please try again.");
  }
  return sendError(res, 503, "AI_SERVICE_UNAVAILABLE", "The AI service is not reachable right now.");
};

exports.analyze = async (req, res) => {
  if (!req.file) {
    return sendError(res, 400, "MISSING_FILE", "Please upload a .npy or .csv file.");
  }

  const filePath = req.file.path;
  const started = Date.now();

  try {
    const baseUrl = process.env.FASTAPI_URL || "http://localhost:8000";
    const buffer = await fs.promises.readFile(filePath);

    const form = new FormData();
    form.append("file", new Blob([buffer]), req.file.originalname);
    const isSample = /^eeg_\d{3}\.(npy|csv)$/i.test(req.file.originalname);
    form.append("is_demo", req.body.isDemo === "true" && isSample ? "true" : "false");
    form.append("k", "5");

    let ai;
    try {
      const response = await axios.post(`${baseUrl}/api/predict`, form, {
        timeout: 120000,
        maxBodyLength: Infinity,
      });
      ai = response.data;
    } catch (err) {
      await removeFile(filePath);
      return handleAiError(res, err);
    }

    const format = path.extname(req.file.originalname).slice(1).toLowerCase();

    const signal = await Signal.create({
      userId: req.user._id,
      originalName: req.file.originalname,
      format,
      storagePath: filePath,
    });

    const latencyMs = Date.now() - started;

    const result = await Result.create({
      signalId: signal._id,
      userId: req.user._id,
      modelVersion: ai.model_version,
      domain: ai.domain,
      retrieved: ai.retrieved,
      scoreMargin: ai.score_margin,
      isDemo: ai.is_demo,
      confidenceWarning: ai.confidence_warning,
      warnings: ai.warnings,
      scopeNotice: ai.scope_notice,
      latencyMs,
    });

    return res.status(201).json({
      success: true,
      resultId: result._id,
      signalId: signal._id,
      model_version: result.modelVersion,
      domain: result.domain,
      retrieved: result.retrieved,
      score_margin: result.scoreMargin,
      is_demo: result.isDemo,
      confidence_warning: result.confidenceWarning,
      warnings: result.warnings,
      scope_notice: result.scopeNotice,
      latency_ms: latencyMs,
    });
  } catch (error) {
    await removeFile(filePath);
    console.error("Analyze error:", error.message);
    return sendError(res, 500, "SERVER_ERROR", "Something went wrong. Please try again.");
  }
};