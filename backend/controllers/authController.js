const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const User = require("../models/User");
const Otp = require("../models/Otp");
const { sendOtpEmail } = require("../utils/sendEmail");

const OTP_EXPIRY_MINUTES = 5;
const MAX_OTP_ATTEMPTS = 5;

const sendError = (res, status, code, message) =>
  res.status(status).json({ success: false, code, message });

const deliverOtp = async (email, otp, purpose) => {
  let emailSent = false;

  try {
    await sendOtpEmail(email, otp, purpose);
    emailSent = true;
  } catch (error) {
    console.error("Email send failed:", error.message);
  }

  if (process.env.DEV_SHOW_OTP === "true") {
    return { devOtp: otp };
  }

  if (!emailSent) {
    throw new Error("OTP email delivery failed");
  }

  return {};
};
exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return sendError(res, 400, "MISSING_FIELDS", "Name, email and password are required.");
    }
    if (password.length < 8) {
      return sendError(res, 400, "WEAK_PASSWORD", "Password must be at least 8 characters.");
    }

    const cleanEmail = email.toLowerCase().trim();
    const passwordHash = await bcrypt.hash(password, 10);

    let user = await User.findOne({ email: cleanEmail });

    if (user && user.isVerified) {
      return sendError(res, 409, "EMAIL_EXISTS", "An account with this email already exists.");
    }

    if (user) {
      // Account started earlier but never verified: update it and send a new code
      user.name = name.trim();
      user.passwordHash = passwordHash;
      await user.save();
    } else {
      user = await User.create({ name, email: cleanEmail, passwordHash });
    }

    // Create a 6-digit OTP, store only its hash
    const otp = crypto.randomInt(100000, 1000000).toString();
    const otpHash = await bcrypt.hash(otp, 10);

    await Otp.deleteMany({ email: cleanEmail, purpose: "signup" });
    await Otp.create({
      email: cleanEmail,
      otpHash,
      purpose: "signup",
      expiresAt: new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000),
    });

    // DEV ONLY: show the OTP until email sending is added
    const { devOtp } = await deliverOtp(cleanEmail, otp, "signup");

    return res.status(201).json({
      success: true,
      message: "Account created. Enter the OTP sent to your email to verify.",
      ...(devOtp && { devOtp }),
    });
  } catch (error) {
    console.error("Register error:", error.message);
    return sendError(res, 500, "SERVER_ERROR", "Something went wrong. Please try again.");
  }
};
exports.verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return sendError(res, 400, "MISSING_FIELDS", "Email and OTP are required.");
    }

    const cleanEmail = email.toLowerCase().trim();
    const record = await Otp.findOne({ email: cleanEmail, purpose: "signup" });

    if (!record || record.expiresAt < new Date()) {
      if (record) await record.deleteOne();
      return sendError(res, 400, "OTP_EXPIRED", "OTP has expired. Please register again to get a new one.");
    }

    if (record.attempts >= MAX_OTP_ATTEMPTS) {
      await record.deleteOne();
      return sendError(res, 429, "TOO_MANY_ATTEMPTS", "Too many wrong attempts. Please register again.");
    }

    const isMatch = await bcrypt.compare(String(otp), record.otpHash);
    if (!isMatch) {
      record.attempts += 1;
      await record.save();
      return sendError(res, 400, "INVALID_OTP", "Incorrect OTP.");
    }

    const user = await User.findOneAndUpdate(
      { email: cleanEmail },
      { isVerified: true },
      { returnDocument: "after" }
    );
    if (!user) {
      return sendError(res, 404, "USER_NOT_FOUND", "No account found for this email.");
    }

    await record.deleteOne();

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });
    res.cookie("token", token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      success: true,
      message: "Account verified.",
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (error) {
    console.error("Verify OTP error:", error.message);
    return sendError(res, 500, "SERVER_ERROR", "Something went wrong. Please try again.");
  }
};
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return sendError(res, 400, "MISSING_FIELDS", "Email and password are required.");
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });

    // Same message for wrong email and wrong password, so nobody can guess which emails exist
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return sendError(res, 401, "INVALID_CREDENTIALS", "Incorrect email or password.");
    }

    if (!user.isVerified) {
      return sendError(res, 403, "NOT_VERIFIED", "Please verify your email with the OTP first.");
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });
    res.cookie("token", token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.status(200).json({
      success: true,
      message: "Logged in.",
      user: { id: user._id, name: user.name, email: user.email },
    });
  } catch (error) {
    console.error("Login error:", error.message);
    return sendError(res, 500, "SERVER_ERROR", "Something went wrong. Please try again.");
  }
};

exports.logout = (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
  return res.status(200).json({ success: true, message: "Logged out." });
};

exports.getMe = (req, res) => {
  return res.status(200).json({
    success: true,
    user: { id: req.user._id, name: req.user.name, email: req.user.email },
  });
};
const RESEND_COOLDOWN_SECONDS = 60;

exports.resendOtp = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return sendError(res, 400, "MISSING_FIELDS", "Email is required.");
    }

    const cleanEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: cleanEmail });

    // Same reply whether or not the account exists, so emails can't be guessed
    const okReply = {
      success: true,
      message: "If this account needs verification, a new OTP has been sent.",
    };

    if (!user || user.isVerified) {
      return res.status(200).json(okReply);
    }

    const existing = await Otp.findOne({ email: cleanEmail, purpose: "signup" });
    if (existing) {
      const secondsSince = (Date.now() - existing.createdAt.getTime()) / 1000;
      if (secondsSince < RESEND_COOLDOWN_SECONDS) {
        const wait = Math.ceil(RESEND_COOLDOWN_SECONDS - secondsSince);
        return sendError(res, 429, "RESEND_TOO_SOON", `Please wait ${wait} seconds before asking for a new OTP.`);
      }
    }

    const otp = crypto.randomInt(100000, 1000000).toString();
    const otpHash = await bcrypt.hash(otp, 10);

    await Otp.deleteMany({ email: cleanEmail, purpose: "signup" });
    await Otp.create({
      email: cleanEmail,
      otpHash,
      purpose: "signup",
      expiresAt: new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000),
    });

 const { devOtp } = await deliverOtp(cleanEmail, otp, "signup"); 

    return res.status(200).json({ ...okReply, ...(devOtp && { devOtp }) });
  } catch (error) {
    console.error("Resend OTP error:", error.message);
    return sendError(res, 500, "SERVER_ERROR", "Something went wrong. Please try again.");
  }
};
exports.forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return sendError(res, 400, "MISSING_FIELDS", "Email is required.");
    }

    const cleanEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: cleanEmail });

    // Same reply whether or not the account exists
    const okReply = {
      success: true,
      message: "If an account exists for this email, a reset code has been sent.",
    };

    if (!user || !user.isVerified) {
      return res.status(200).json(okReply);
    }

    const existing = await Otp.findOne({ email: cleanEmail, purpose: "reset" });
    if (existing) {
      const secondsSince = (Date.now() - existing.createdAt.getTime()) / 1000;
      if (secondsSince < RESEND_COOLDOWN_SECONDS) {
        const wait = Math.ceil(RESEND_COOLDOWN_SECONDS - secondsSince);
        return sendError(res, 429, "RESEND_TOO_SOON", `Please wait ${wait} seconds before asking for a new code.`);
      }
    }

    const otp = crypto.randomInt(100000, 1000000).toString();
    const otpHash = await bcrypt.hash(otp, 10);

    await Otp.deleteMany({ email: cleanEmail, purpose: "reset" });
    await Otp.create({
      email: cleanEmail,
      otpHash,
      purpose: "reset",
      expiresAt: new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000),
    });

    const { devOtp } = await deliverOtp(cleanEmail, otp, "reset");

    return res.status(200).json({ ...okReply, ...(devOtp && { devOtp }) });
  } catch (error) {
    console.error("Forgot password error:", error.message);
    return sendError(res, 500, "SERVER_ERROR", "Something went wrong. Please try again.");
  }
};

exports.resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    if (!email || !otp || !newPassword) {
      return sendError(res, 400, "MISSING_FIELDS", "Email, code and new password are required.");
    }
    if (newPassword.length < 8) {
      return sendError(res, 400, "WEAK_PASSWORD", "Password must be at least 8 characters.");
    }

    const cleanEmail = email.toLowerCase().trim();
    const record = await Otp.findOne({ email: cleanEmail, purpose: "reset" });

    if (!record || record.expiresAt < new Date()) {
      if (record) await record.deleteOne();
      return sendError(res, 400, "OTP_EXPIRED", "Reset code has expired. Please request a new one.");
    }

    if (record.attempts >= MAX_OTP_ATTEMPTS) {
      await record.deleteOne();
      return sendError(res, 429, "TOO_MANY_ATTEMPTS", "Too many wrong attempts. Please request a new code.");
    }

    const isMatch = await bcrypt.compare(String(otp), record.otpHash);
    if (!isMatch) {
      record.attempts += 1;
      await record.save();
      return sendError(res, 400, "INVALID_OTP", "Incorrect code.");
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    const user = await User.findOneAndUpdate(
      { email: cleanEmail },
      { passwordHash },
      { returnDocument: "after" }
    );
    if (!user) {
      return sendError(res, 404, "USER_NOT_FOUND", "No account found for this email.");
    }

    await record.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Password updated. Please log in with your new password.",
    });
  } catch (error) {
    console.error("Reset password error:", error.message);
    return sendError(res, 500, "SERVER_ERROR", "Something went wrong. Please try again.");
  }
};