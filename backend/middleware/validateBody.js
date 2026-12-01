const onlyStrings = (...fields) => (req, res, next) => {
  const body = req.body || {};
  for (const field of fields) {
    if (body[field] !== undefined && typeof body[field] !== "string") {
      return res.status(400).json({
        success: false,
        code: "INVALID_INPUT",
        message: `${field} must be text.`,
      });
    }
  }
  next();
};

module.exports = { onlyStrings };