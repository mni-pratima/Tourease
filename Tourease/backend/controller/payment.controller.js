const axios = require("axios");
const Booking = require("../model/Booking");
const Package = require("../model/Package");
const sendEmail = require("../utils/email");

// bookingDetails: check if user already booked package for the bookingDate, check availability
const bookingDetails = async (req, res) => {
  try {
    const { packageId, bookingDate } = req.body;
    const userId = req.user ? req.user._id : null;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized. Please login." });
    }
    if (!packageId || !bookingDate) {
      return res.status(400).json({ error: "Package ID and booking date are required" });
    }

    // Check if user already booked this package on the bookingDate
    const isBookedByUser = await Booking.exists({
      user: userId,
      package: packageId,
      bookingDate: new Date(bookingDate),
      status: { $in: ["Pending", "Confirmed"] },
    });

    if (isBookedByUser) {
      return res.status(400).json({ message: "You have already booked this package for the selected date." });
    }

    // Check availability by counting confirmed bookings for the package on bookingDate
    // Since Package model has no max capacity, we skip availability check or assume unlimited availability
    // If maxCapacity is added to Package, implement availability check here

    // Fetch package details
    const packageData = await Package.findById(packageId);
    if (!packageData) {
      return res.status(404).json({ error: "Package not found" });
    }

    return res.status(200).json({ package: packageData, message: "Package available for booking" });
  } catch (error) {
    console.error("Error in bookingDetails:", error);
    return res.status(500).json({ error: "Internal server error" });
  }
};

// initiatePayment: create booking with status Pending, initiate Khalti payment, return payment URL
const initiatePayment = async (req, res) => {
  try {
    const {
      amount,
      packageId,
      numberOfPeople,
      bookingDate,
      userName,
      userEmail,
      userPhone,
      userAddress,
    } = req.body;

    const userId = req.user ? req.user._id : null;
    if (!userId) {
      return res.status(401).json({ error: "Unauthorized. Please login." });
    }

    if (!amount || !numberOfPeople || !bookingDate || !userName || !userEmail || !userPhone) {
      return res.status(400).json({ error: "All booking and payment details are required" });
    }

    // Create booking with status Pending
    const newBooking = new Booking({
      user: userId,
      package: packageId,
      numberOfPeople,
      bookingDate: new Date(bookingDate),
      userName,
      userEmail,
      userPhone,
      userAddress,
      amountPaid: amount,
      status: "Pending",
    });

    await newBooking.save();

    // Prepare Khalti payment initiation payload
    const postFields = {
      return_url: `${process.env.FRONTEND_URL}/payment-response`, // frontend route to handle payment response
      website_url: process.env.FRONTEND_URL,
      amount: amount * 100, // Khalti expects amount in paisa
      purchase_order_id: newBooking._id.toString(),
      purchase_order_name: `Booking for ${packageId}`,
      customer_info: {
        name: userName,
        email: userEmail,
        phone: userPhone,
      },
    };

    const config = {
      headers: {
        Authorization: `Key ${process.env.KHALTI_SECRET_KEY}`,
        "Content-Type": "application/json",
      },
    };

    // Initiate payment with Khalti
    const response = await axios.post("https://a.khalti.com/api/v2/epayment/initiate/", postFields, config);

    if (response.data && response.data.payment_url) {
      return res.status(200).json({ paymentUrl: response.data.payment_url, bookingId: newBooking._id });
    } else {
      // Delete booking if payment initiation failed
      await Booking.findByIdAndDelete(newBooking._id);
      return res.status(400).json({ error: "Payment initiation failed. Please try again." });
    }
  } catch (error) {
    console.error("Error in initiatePayment:", error.response?.data || error.message);
    return res.status(500).json({ error: "Internal server error" });
  }
};

// paymentResponse: verify payment status from Khalti, update booking status, send confirmation email
const paymentResponse = async (req, res) => {
  try {
    const { pidx, bookingId } = req.body;

    if (!pidx || !bookingId) {
      return res.status(400).json({ error: "Payment ID and booking ID are required" });
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ error: "Booking not found" });
    }

    if (booking.status !== "Pending") {
      return res.status(400).json({ error: "Booking is not pending payment" });
    }

    const config = {
      headers: {
        Authorization: `Key ${process.env.KHALTI_SECRET_KEY}`,
        "Content-Type": "application/json",
      },
    };

    // Verify payment status with Khalti
    const response = await axios.post(
      "https://a.khalti.com/api/v2/epayment/lookup/",
      { pidx },
      config
    );

    if (response.data && response.data.status === "Completed") {
      // Update booking status to Confirmed
      booking.status = "Confirmed";
      booking.transactionId = pidx;
      await booking.save();

      // Send booking confirmation email
      const emailText = `Dear ${booking.userName},\n\nYour booking for package ${booking.package} has been confirmed.\n\nThank you for choosing us!`;
      await sendEmail({
        from: process.env.EMAIL_USER,
        to: booking.userEmail,
        subject: "Booking Confirmation - Tourease",
        text: emailText,
      });

      return res.status(200).json({ message: "Transaction successful. Your booking is confirmed." });
    } else {
      // Delete booking if payment failed
      await Booking.findByIdAndDelete(bookingId);
      return res.status(400).json({ error: "Transaction failed. Booking has been canceled. Please try again." });
    }
  } catch (error) {
    console.error("Error in paymentResponse:", error.response?.data || error.message);
    return res.status(500).json({ error: "Internal server error" });
  }
};

// Helper method to return package details with availability and recommended packages
const returnPackageDetailsView = async (packageId) => {
  try {
    const packageData = await Package.findById(packageId);
    if (!packageData) {
      throw new Error("Package not found");
    }

    // Count confirmed bookings for availability check (optional)
    const confirmedBookingsCount = await Booking.countDocuments({
      package: packageId,
      status: "Confirmed",
    });

    // Assume unlimited availability as no maxCapacity field in Package
    const packageAvailability = true;

    // For recommended packages, assuming RecommendationController exists with recommend method
    // Here we just return empty array as placeholder
    const recommendedPackages = [];

    // Add isAvailable flag to recommended packages if implemented
    // recommendedPackages.forEach(pkg => {
    //   // availability logic here
    //   pkg.isAvailable = true;
    // });

    return {
      package: packageData,
      packageAvailability,
      recommendedPackages,
    };
  } catch (error) {
    console.error("Error in returnPackageDetailsView:", error);
    throw error;
  }
};

module.exports = {
  bookingDetails,
  initiatePayment,
  paymentResponse,
  returnPackageDetailsView,
};
