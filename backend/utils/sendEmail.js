const axios = require("axios");
const nodemailer = require("nodemailer");

const PURPOSE_TEXT = {
  signup: { subject: "Verify your NeuroRAG account", line: "verify your NeuroRAG account" },
  reset: { subject: "Reset your NeuroRAG password", line: "reset your NeuroRAG password" },
};

const buildContent = (otp, purpose) => {
  const t = PURPOSE_TEXT[purpose] || PURPOSE_TEXT.signup;
  return {
    subject: t.subject,
    text: `Your code to ${t.line} is ${otp}. It expires in 5 minutes. If you did not ask for this, you can ignore this email.`,
    html: `<h2>NeuroRAG Verification</h2><p>Your code to ${t.line} is:</p><h1>${otp}</h1><p>This code expires in 5 minutes. If you did not ask for this, you can ignore this email.</p>`,
  };
};

const sendWithResend = async (to, content) => {
  try {
    await axios.post(
      "https://api.resend.com/emails",
      {
        from: process.env.EMAIL_FROM || "NeuroRAG <onboarding@resend.dev>",
        to: [to],
        subject: content.subject,
        text: content.text,
        html: content.html,
      },
      { headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}` }, timeout: 15000 }
    );
  } catch (err) {
  console.error("Resend diagnostics:", {
    code: err.code,
    status: err.response?.status,
    message: err.message,
    apiKeyPresent: Boolean(process.env.RESEND_API_KEY),
    senderPresent: Boolean(process.env.EMAIL_FROM)
  });

  const detail = err.response?.data?.message || err.message;
  throw new Error(`Resend failed: ${detail}`);
}
};

let transporter;
const sendWithSmtp = async (to, content) => {
  if (!transporter) {
    const port = Number(process.env.SMTP_PORT) || 587;
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp.gmail.com",
      port,
      secure: port === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
  }
  await transporter.sendMail({
    from: process.env.EMAIL_FROM || `"NeuroRAG" <${process.env.SMTP_USER}>`,
    to,
    ...content,
  });
};

exports.sendOtpEmail = async (to, otp, purpose) => {
  const content = buildContent(otp, purpose);

  if (process.env.RESEND_API_KEY) {
    await sendWithResend(to, content);
    return true;
  }
  if (process.env.SMTP_USER && process.env.SMTP_PASS) {
    await sendWithSmtp(to, content);
    return true;
  }
  return false;
};