const nodemailer = require("nodemailer");
require("dotenv").config();
const validator = require("validator");
// Create a transporter using Gmail's SMTP service
const transporter = nodemailer.createTransport({
  service: "Gmail",
  auth: {
    user: process.env.EMAIL_USER, // Ensure this is set correctly
    pass: process.env.EMAIL_PASS, // Ensure this is set correctly
  }
});

// Function to send email

const sendEmail = async (mailOptions) => {
  const { from, to, subject, text, html } = mailOptions;

  // Validate recipient email
  if (!to || !validator.isEmail(to.trim())) {
    throw new Error("Invalid recipient email");
  }

  // Use the top-level transporter instead of creating a new one
  // Send email with html if provided, otherwise use text
  await transporter.sendMail({
    from: `Tourease <${from}>`,
    to: to.trim(), // Trim email
    subject,
    text: text || undefined,
    html: html || undefined,
  });
};

module.exports = sendEmail;
