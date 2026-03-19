const Booking = require("../model/Booking");
const Package = require("../model/Package");
const Bill = require("../model/Bill");
const crypto = require("crypto");
const sendEmail = require('../utils/email');
const mongoose = require("mongoose");

// Utility to send booking confirmation email
const sendConfirmationEmail = async (booking, email) => {
  const htmlMessage = `
    <h2>Booking Confirmation</h2>
    <p>Dear ${booking.userName},</p>
    <p>Your booking has been confirmed with the following details:</p>
    <ul>
      <li><strong>Package:</strong> ${booking.package?.packageName || "N/A"}</li>
      <li><strong>Booking Date:</strong> ${new Date(booking.bookingDate).toLocaleDateString()}</li>
      <li><strong>Number of People:</strong> ${booking.numberOfPeople}</li>
      <li><strong>Total Price:</strong> $${booking.amountPaid}</li>
      <li><strong>Status:</strong> ${booking.status}</li>
    </ul>
    <p>Please visit the office for further details.</p>
    <p>Thank you for choosing our service!</p>
  `;
  try {
    await sendEmail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: "Booking Confirmed",
      html: htmlMessage,
    });
  } catch (error) {
    console.error("Error in sendConfirmationEmail:", error.message);
    throw error;
  }
};

// Utility to send rejection email
const sendRejectionEmail = async (booking, reason, email) => {
  const message = `Dear ${booking.userName}, your booking for ${booking.package?.packageName || "the package"} has been rejected. Reason: ${reason || "No reason provided"}.`;
  await sendEmail({
    from: process.env.EMAIL_USER,
    to: email,
    subject: "Booking Rejected",
    text: message,
  });
};

// Create a new booking
const createBooking = async (req, res) => {
  try {
    const { packageId, numberOfPeople, bookingDate, userName, userEmail, userPhone, userAddress } = req.body;

    if (!req.user) {
      return res.status(401).json({ error: "Unauthorized. Please login." });
    }

    const packageData = await Package.findById(packageId);
    if (!packageData) {
      return res.status(404).json({ error: "Package not found" });
    }

    const totalAmount = packageData.price * numberOfPeople;
    const transactionId = crypto.randomBytes(8).toString("hex");

    const newBooking = new Booking({
      user: req.user._id,
      package: packageId,
      numberOfPeople,
      bookingDate,
      userName,
      userEmail,
      userPhone,
      userAddress,
      amountPaid: totalAmount,
      paymentStatus: "pending",
      transactionId,
    });

    await newBooking.save();

    return res.status(201).json({ success: "Booking created!", booking: newBooking });
  } catch (error) {
    console.error("--- DATABASE VALIDATION ERROR ---");
    console.error(error.message);
    return res.status(500).json({ 
      error: "Booking failed", 
      details: error.message 
    });
  }
};

// Get all bookings for the logged-in user
const getUserBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate("package", "packageName price duration");
    res.status(200).json(bookings);
  } catch (error) {
    console.error("Error fetching bookings:", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Get all bookings (Admin only)
const getAdminBookings = async (req, res) => {
  try {
    if (!req.user || req.user.role !== "admin") {
      return res.status(403).json({ error: "Access denied. Admins only" });
    }

    const bookings = await Booking.find()
      .populate("user", "name email")
      .populate({
        path: "package",
        match: { createdBy: req.user._id },
        select: "packageName price",
      });

    const filteredBookings = bookings.filter((b) => b.package !== null);

    const bookingsWithBillStatus = await Promise.all(
      filteredBookings.map(async (booking) => {
        const bill = await Bill.findOne({ bookingId: booking.bookingId });
        return {
          ...booking.toObject(),
          paymentStatus: bill ? bill.status : booking.paymentStatus,
        };
      })
    );

    res.status(200).json(bookingsWithBillStatus);
  } catch (error) {
    console.error("Error fetching admin bookings:", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Reject a booking (Admin only)
const rejectBooking = async (req, res) => {
  try {
    if (!req.user || req.user.role !== "admin") {
      return res.status(403).json({ error: "Access denied. Admins only" });
    }

    const { bookingId } = req.params;
    const { reason } = req.body;

    const booking = await Booking.findById(bookingId)
      .populate("package", "packageName")
      .populate("user", "email");

    if (!booking) {
      return res.status(404).json({ error: "Booking not found" });
    }

    booking.status = "Rejected";
    await booking.save();

    try {
      const recipientEmail = booking.userEmail || (booking.user && booking.user.email);
      if (recipientEmail) {
        await sendRejectionEmail(booking, reason, recipientEmail);
      }
    } catch (emailError) {
      console.error("Error sending rejection email:", emailError.message);
    }

    res.status(200).json({ success: "Booking rejected", booking });
  } catch (error) {
    console.error("Error rejecting booking:", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Confirm a booking (Admin only)
const confirmBooking = async (req, res) => {
  try {
    if (!req.user || req.user.role !== "admin") {
      return res.status(403).json({ error: "Access denied. Admins only" });
    }

    const { bookingId } = req.params;
    const booking = await Booking.findById(bookingId).populate("package user");

    if (!booking) {
      return res.status(404).json({ error: "Booking not found" });
    }

    booking.status = "Confirmed";
    await booking.save();

    try {
      await sendConfirmationEmail(booking, booking.user.email);
    } catch (emailError) {
      console.error("Error sending email:", emailError.message);
    }

    res.status(200).json({ success: "Booking confirmed!", booking });
  } catch (error) {
    console.error("Confirm error:", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

const getAdminNotifications = async (req, res) => {
  try {
    if (!req.user || req.user.role !== "admin") {
      return res.status(403).json({ error: "Access denied. Admins only" });
    }
    const notifications = await Booking.find({ status: "Pending" })
      .populate("user", "name email")
      .populate("package", "packageName");
    res.status(200).json(notifications);
  } catch (error) {
    console.error("Confirm error:", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

const cancelBooking = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const booking = await Booking.findById(bookingId);
    if (!booking) return res.status(404).json({ error: "Booking not found" });
    if (booking.user.toString() !== req.user.id) return res.status(403).json({ error: "Unauthorized" });

    booking.status = "Cancelled";
    await booking.save();
    res.status(200).json({ message: "Booking canceled" });
  } catch (error) {
    console.error("Confirm error:", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

const updatePaymentStatus = async (req, res) => {
  try {
    const { bookingId } = req.params;
    const { paymentStatus } = req.body;
    const booking = await Booking.findOne({ bookingId: Number(bookingId) });
    if (!booking) return res.status(404).json({ error: "Booking not found" });

    booking.paymentStatus = paymentStatus;
    await booking.save();
    res.status(200).json({ success: "Updated", booking });
  } catch (error) {
    console.error("Confirm error:", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

const getBookingDetailsByBookingId = async (req, res) => {
  const bookingId = req.query.bookingId || req.params.bookingId;
  try {
    const booking = mongoose.Types.ObjectId.isValid(bookingId) 
      ? await Booking.findById(bookingId).populate("user package")
      : await Booking.findOne({ bookingId: Number(bookingId) }).populate("user package");

    if (!booking) return res.status(404).json({ error: "Booking not found" });

    const bill = await Bill.findOne({ $or: [{ bookingId: booking.bookingId }, { booking: booking._id }] });

    res.status(200).json({
      booking,
      packageData: booking.package,
      billStatus: bill?.status || "unpaid"
    });
  } catch (error) {
    console.error("Confirm error:", error.message);
    res.status(500).json({ error: "Failed to fetch details" });
  }
};

module.exports = {
  createBooking,
  getUserBookings,
  getAdminBookings,
  confirmBooking,
  getAdminNotifications,
  cancelBooking,
  rejectBooking,
  updatePaymentStatus,
  getBookingDetailsByBookingId
};