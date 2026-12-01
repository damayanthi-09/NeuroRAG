const nodemailer = require("nodemailer");

let transporter;

const isConfigured = () =>
  Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

const getTransporter = () => {
  if (!transporter) {
    const port = Number(process.env.SMTP_PORT) || 587;
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure: port === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
  }
  return transporter;
};

const PURPOSE_TEXT = {
  signup: { subject: "Verify your NeuroRAG account", line: "verify your NeuroRAG account" },
  reset: { subject: "Reset your NeuroRAG password", line: "reset your NeuroRAG password" },
};

exports.sendOtpEmail = async (to, otp, purpose) => {
  if (!isConfigured()) return false;

  const text = PURPOSE_TEXT[purpose] || PURPOSE_TEXT.signup;

  await getTransporter().sendMail({
    from: process.env.EMAIL_FROM || process.env.SMTP_USER,
    to,
    subject: text.subject,
    text: `Your code to ${text.line} is ${otp}. It expires in 5 minutes. If you did not ask for this, you can ignore this email.`,
    html: `<p>Your code to ${text.line} is:</p><p style="font-size:24px;letter-spacing:4px"><b>${otp}</b></p><p>It expires in 5 minutes. If you did not ask for this, you can ignore this email.</p>`,
  });

  return true;
};