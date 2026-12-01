const express = require("express");
const { getResearchSummary } = require("../controllers/researchController");

const router = express.Router();

router.get("/research-summary", getResearchSummary);

module.exports = router;