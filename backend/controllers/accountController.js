const fs = require("fs");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Otp = require("../models/otp");
const Signal = require("../models/Signal");
const Result = require("../models/Result");
const Question = require("../models/Question");
const Feedback = require("../models/Feedback");

const sendError = (res, status, code, message) =>
  res.status(status).json({ success: false, code, message });

exports.deleteAccount = async (req, res) => {
  try {
    const { password } = req.body;
    if (!password) {
      return sendError(res, 400, "MISSING_FIELDS", "Password is required to delete your account.");
    }

    const user = await User.findById(req.user._id);
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return sendError(res, 401, "INVALID_CREDENTIALS", "Incorrect password.");
    }

    // Delete the uploaded EEG files from disk
    const signals = await Signal.find({ userId: user._id }, "storagePath");
    await Promise.all(signals.map((s) => fs.promises.unlink(s.storagePath).catch(() => {})));

    // Delete everything the user owns
    await Promise.all([
      Feedback.deleteMany({ userId: user._id }),
      Question.deleteMany({ userId: user._id }),
      Result.deleteMany({ userId: user._id }),
      Signal.deleteMany({ userId: user._id }),
      Otp.deleteMany({ email: user.email }),
    ]);
    await user.deleteOne();

  res.clearCookie("token", {
  httpOnly: true,
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  secure: process.env.NODE_ENV === "production",
});

    return res.status(200).json({
      success: true,
      message: "Your account and all your data have been deleted.",
    });
  } catch (error) {
    console.error("Delete account error:", error.message);
    return sendError(res, 500, "SERVER_ERROR", "Something went wrong. Please try again.");
  }
};