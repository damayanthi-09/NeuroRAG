const mongoose = require("mongoose");
const Result = require("../models/Result");

const sendError = (res, status, code, message) =>
  res.status(status).json({ success: false, code, message });

exports.getResult = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return sendError(res, 404, "RESULT_NOT_FOUND", "Result not found.");
    }

    // Only the owner can read a result
    const result = await Result.findOne({ _id: id, userId: req.user._id }).populate(
      "signalId",
      "originalName format uploadedAt"
    );

    if (!result) {
      return sendError(res, 404, "RESULT_NOT_FOUND", "Result not found.");
    }

    return res.status(200).json({
      success: true,
      resultId: result._id,
      signalId: result.signalId?._id,
      file_name: result.signalId?.originalName,
      file_format: result.signalId?.format,
      model_version: result.modelVersion,
      domain: result.domain,
      retrieved: result.retrieved,
      score_margin: result.scoreMargin,
      is_demo: result.isDemo,
      confidence_warning: result.confidenceWarning,
      warnings: result.warnings,
      scope_notice: result.scopeNotice,
      latency_ms: result.latencyMs,
      created_at: result.createdAt,
    });
  } catch (error) {
    console.error("Get result error:", error.message);
    return sendError(res, 500, "SERVER_ERROR", "Something went wrong. Please try again.");
  }
};

exports.getHistory = async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 50);

    const filter = { userId: req.user._id };

    const [total, results] = await Promise.all([
      Result.countDocuments(filter),
      Result.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate("signalId", "originalName format"),
    ]);

    const items = results.map((r) => ({
      resultId: r._id,
      file_name: r.signalId?.originalName,
      file_format: r.signalId?.format,
      domain: r.domain,
      top_sentence: r.retrieved?.[0]?.sentence,
      is_demo: r.isDemo,
      created_at: r.createdAt,
    }));

    return res.status(200).json({
      success: true,
      page,
      limit,
      total,
      items,
    });
  } catch (error) {
    console.error("History error:", error.message);
    return sendError(res, 500, "SERVER_ERROR", "Something went wrong. Please try again.");
  }
};