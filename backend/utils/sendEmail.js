const nodemailer = require("nodemailer");

const sendVerificationEmail = async (toEmail, token) => {
  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  const verifyLink = `http://localhost:5000/api/auth/verify?token=${token}`;

  const mailOptions = {
    from: `"Cycle Tracker" <${process.env.EMAIL_USER}>`,
    to: toEmail,
    subject: "Verify your email",
    html: `
      <h2>Welcome to Cycle Tracker</h2>
      <p>Click the link below to verify your account:</p>
      <a href="${verifyLink}" style="
        background:#8b5cf6;
        color:white;
        padding:12px 24px;
        border-radius:6px;
        text-decoration:none;
        display:inline-block;
        margin-top:12px;
      ">Verify Email</a>
      <p style="margin-top:16px;color:#666;">Link expires in 24 hours.</p>
    `,
  };

  await transporter.sendMail(mailOptions);
};

module.exports = sendVerificationEmail;