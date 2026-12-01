const fs = require("fs");
const path = require("path");

const researchDir = () =>
  process.env.RESEARCH_DIR || path.join(__dirname, "..", "..", "model", "research");

const sendError = (res, status, code, message) =>
  res.status(status).json({ success: false, code, message });

const ASSET_BASE = "/api/research-assets/";

exports.researchDir = researchDir;

exports.getResearchSummary = async (req, res) => {
  try {
    const file = path.join(researchDir(), "research.json");
    const raw = await fs.promises.readFile(file, "utf8");
    const data = JSON.parse(raw);

    // Turn relative image paths (figures/x.png) into URLs the backend serves
    (data.tabs || []).forEach((tab) => {
      (tab.blocks || []).forEach((block) => {
        if (block.type === "image" && block.src && !/^(https?:)?\//.test(block.src)) {
          block.src = ASSET_BASE + block.src.replace(/^\.?\//, "");
        }
      });
    });

    return res.status(200).json({ success: true, ...data });
  } catch (error) {
    if (error.code === "ENOENT") {
      return sendError(res, 404, "RESEARCH_NOT_FOUND", "Research content is not available yet.");
    }
    console.error("Research summary error:", error.message);
    return sendError(res, 500, "SERVER_ERROR", "Something went wrong. Please try again.");
  }
};