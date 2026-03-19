const express = require("express");
const router = express.Router();
const { protectRoute } = require("../middleware/protectRoute");
const {
  bookingDetails,
  initiatePayment,
  paymentResponse,
} = require("../controller/payment.controller");

// Protect all routes to require authentication
router.use(protectRoute);

// Route to check booking details and availability
router.post("/booking-details", bookingDetails);

// Route to initiate payment and create pending booking
router.post("/initiate-payment", initiatePayment);

// Route to handle payment response and update booking status
router.post("/payment-response", paymentResponse);

module.exports = router;
