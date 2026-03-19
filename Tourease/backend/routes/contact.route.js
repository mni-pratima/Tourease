
const express = require('express');
const router = express.Router();
const nodemailer = require('nodemailer');
const { getAllMessages, deleteMessage, createMessage,  } = require("../controller/contact.controller");

// Create a new message
router.post("/", createMessage); // Add route for creating a new message

// Fetch all messages
router.get("/", getAllMessages); // Fetch all messages

// Delete a message
router.delete("/:messageId", deleteMessage);

// Reply to contact enquiry
router.post('/reply', async (req, res) => {
  const { receiverEmail, text } = req.body;

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: receiverEmail,
    subject: "Re: Your Enquiry",
    text,
  };

  try {
    await transporter.sendMail(mailOptions);
    res.status(200).json({ message: "Reply sent successfully!" });
  } catch (error) {
    console.error("Error sending email:", error);
    res.status(500).json({ error: "Failed to send email." });
  }
});

module.exports = router;
