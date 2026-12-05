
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
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    throw new Error("RESEND_API_KEY is not configured");
  }

  const content = PURPOSE_TEXT[purpose] || PURPOSE_TEXT.signup;

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: "NeuroRAG <onboarding@resend.dev>",
      to: [to],
      subject: content.subject,
      text: `Your code to ${content.line} is ${otp}. It expires in 5 minutes.`,
      html: `
        <div style="font-family: Arial, sans-serif;">
          <h2>NeuroRAG Verification</h2>
          <p>Your code to ${content.line} is:</p>
          <h1>${otp}</h1>
          <p>This code expires in 5 minutes.</p>
        </div>
      `,
    }),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      `Resend email failed (${response.status}): ${JSON.stringify(result)}`
    );
  }

  console.log("OTP email accepted by Resend:", result.id);
  return result;
};

