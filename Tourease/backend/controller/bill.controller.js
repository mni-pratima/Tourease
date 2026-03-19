const Bill = require("../model/Bill");
const Booking = require("../model/Booking");

// Get all bills with user and booking details
exports.getBills = async (req, res) => {
  try {
    const bills = await Bill.find()
      .populate("user", "userName email phoneNumber")
      .lean();

    const billsWithBooking = await Promise.all(
      bills.map(async (bill) => {
        const booking = await Booking.findOne({ bookingId: bill.bookingId }).populate("user package");
    // Removed conversion of "pending" to "unpaid" to reflect actual payment status
    // if (booking && booking.paymentStatus === "pending") {
    //   booking.paymentStatus = "unpaid";
    // }
        return {
          ...bill,
          booking: booking || null,
          packageData: booking ? booking.package : null,
        };
      })
    );

    res.status(200).json(billsWithBooking);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch bills" });
  }
};

// Get booking details by bookingId
exports.getBookingDetailsByBookingId = async (req, res) => {
  const { bookingId } = req.params;
  try {
    const booking = await Booking.findOne({ bookingId: Number(bookingId) }).populate("user package");
    if (!booking) {
      return res.status(404).json({ error: "Booking not found" });
    }
    // Removed conversion of "pending" to "unpaid" to reflect actual payment status
    // if (booking.paymentStatus === "pending") {
    //   booking.paymentStatus = "unpaid";
    // }

    res.status(200).json({
      bookingId: booking.bookingId,
      user: booking.user,
      package: booking.package,
      bookingDate: booking.bookingDate,
      numberOfPeople: booking.numberOfPeople,
      amount: booking.amountPaid || 0,
      description: `Booking for ${booking.userName} on ${booking.bookingDate.toDateString()}`,
      paymentStatus: booking.paymentStatus || "unpaid",
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch booking details" });
  }
};

// Create a new bill
exports.createBill = async (req, res) => {
  try {
    let { user, bookingId, amount, description, status } = req.body;

    // Removed conversion of "pending" to "unpaid" to reflect actual payment status
    // if (status === "pending") {
    //   status = "unpaid";
    // }

    const existingBill = await Bill.findOne({ bookingId });
    if (existingBill) {
      return res.status(400).json({ error: "A bill with this bookingId already exists" });
    }

    const newBill = new Bill({
      user,
      bookingId,
      amount,
      description,
      status,
      adminChanged: false,
    });

    await newBill.save();

    // Update booking paymentStatus to match bill status
    const booking = await Booking.findOne({ bookingId });
    if (booking) {
      booking.paymentStatus = status;
      await booking.save();
    }

    res.status(201).json(newBill);
  } catch (error) {
    res.status(500).json({ error: "Failed to create bill" });
  }
};

// Update a bill
exports.updateBill = async (req, res) => {
  const { id } = req.params;
  try {
    let updateData = { ...req.body };

    // Convert "pending" to "unpaid"
    // Removed conversion of "pending" to "unpaid" to reflect actual payment status
    // if (updateData.status === "pending") {
    //   updateData.status = "unpaid";
    // }

    // Set adminChanged flag if status is updated
    if (updateData.status) {
      updateData.adminChanged = true;
    }

    const updatedBill = await Bill.findByIdAndUpdate(id, updateData, { new: true });
    if (!updatedBill) {
      return res.status(404).json({ error: "Bill not found" });
    }

    // Sync payment status in Booking model
    if (updateData.status) {
      const booking = await Booking.findOne({ bookingId: updatedBill.bookingId });
      if (booking) {
        console.log(`Syncing booking paymentStatus to ${updateData.status} for bookingId ${updatedBill.bookingId}`);
        booking.paymentStatus = updateData.status;
        await booking.save();
      } else {
        console.log(`Booking not found for bookingId ${updatedBill.bookingId} during bill update sync`);
      }
    }

    res.status(200).json(updatedBill);
  } catch (error) {
    console.error("Failed to update bill:", error);
    res.status(500).json({ error: "Failed to update bill" });
  }
};

// Delete a bill
exports.deleteBill = async (req, res) => {
  const { id } = req.params;
  try {
    const deletedBill = await Bill.findByIdAndDelete(id);
    if (!deletedBill) {
      return res.status(404).json({ error: "Bill not found" });
    }
    res.status(200).json({ message: "Bill deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete bill" });
  }
};