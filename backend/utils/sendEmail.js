
const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const PURPOSE_TEXT = {
  signup: {
    subject: "Verify your NeuroRAG account",
    line: "verify your NeuroRAG account",
  },
  reset: {
    subject: "Reset your NeuroRAG password",
    line: "reset your NeuroRAG password",
  },
};

exports.sendOtpEmail = async (to, otp, purpose) => {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    throw new Error("Gmail SMTP credentials are not configured");
  }

  const content = PURPOSE_TEXT[purpose] || PURPOSE_TEXT.signup;

  return transporter.sendMail({
    from: `"NeuroRAG" <${process.env.SMTP_USER}>`,
    to,
    subject: content.subject,
    text: `Your code to ${content.line} is ${otp}. It expires in 5 minutes.`,
    html: `
      <h2>NeuroRAG Verification</h2>
      <p>Your code to ${content.line} is:</p>
      <h1>${otp}</h1>
      <p>This code expires in 5 minutes.</p>
    `,
  });
};
