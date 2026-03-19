const express = require("express");
const router = express.Router();
const {
  createBooking,
  getUserBookings,
  getAdminNotifications,
  confirmBooking,
  getAdminBookings,
  cancelBooking,
  rejectBooking,
  updatePaymentStatus,
  getBookingDetailsByBookingId,
} = require("../controller/booking.controller");
const { protectRoute } = require("../middleware/protectRoute");

// Existing routes
router.post("/create", protectRoute, createBooking);
router.get("/", protectRoute, getUserBookings);
router.get("/bookingId", protectRoute, getBookingDetailsByBookingId);
router.put("/confirm/:bookingId", protectRoute, confirmBooking);
router.get("/admin", protectRoute, getAdminBookings);
router.get("/admin/notifications", protectRoute, getAdminNotifications);
router.put("/cancel/:bookingId", protectRoute, cancelBooking);
router.put("/reject/:bookingId", protectRoute, rejectBooking);
router.put("/payment-status/:bookingId", protectRoute, updatePaymentStatus);

module.exports = router;
