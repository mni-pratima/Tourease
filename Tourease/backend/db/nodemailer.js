import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com", // Updated to Gmail SMTP server

  port: 587,
  auth: {
    user: process.env.EMAIL_USER, // Updated to use EMAIL_USER
    pass: process.env.EMAIL_PASS, // Updated to use EMAIL_PASS
  },

});

export default transporter;
app.post("/api/contact/reply", async (req, res) => {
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