const express = require("express");
const router = express.Router();
const billController = require("../controller/bill.controller");

// Get all bills
router.get("/", billController.getBills);

// Get booking details by bookingId
router.get("/booking/:bookingId", billController.getBookingDetailsByBookingId);

// Create a new bill
router.post("/", billController.createBill);

// Update a bill
router.put("/:id", billController.updateBill);

// Delete a bill
router.delete("/:id", billController.deleteBill);

module.exports = router;
