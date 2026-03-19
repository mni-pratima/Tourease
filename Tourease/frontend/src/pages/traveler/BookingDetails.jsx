import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import PrintIcon from "@mui/icons-material/Print";
import ShareIcon from "@mui/icons-material/Share";

const BookingDetails = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const [booking, setBooking] = useState(location.state?.booking || null);
  const [packageData, setPackageData] = useState(
    location.state?.packageData || null,
  );
  const [paymentStatus, setPaymentStatus] = useState(
    location.state?.booking?.paymentStatus || "unpaid",
  );

  useEffect(() => {
    if (
      !location.state ||
      !location.state.booking ||
      !location.state.packageData
    ) {
      navigate("/my-bookings");
      return;
    }

    const fetchBookingDetails = async () => {
      try {
        const bookingId =
          location.state.booking.bookingId || location.state.booking._id;
        if (!bookingId) return;

        const res = await axios.get(
          `/api/bookings/bookingId?bookingId=${bookingId}`,
          { withCredentials: true },
        );
        if (res.data) {
          setBooking(res.data.booking);
          setPackageData(res.data.packageData);
          setPaymentStatus(res.data.billStatus || "unpaid");
        }
      } catch (error) {
        console.error("Failed to fetch booking details:", error);
      }
    };

    fetchBookingDetails();
  }, [location.state, navigate]);

  const handleKhaltiPayment = async () => {
    try {
      const res = await axios.post(
        "/api/payments/initiate-payment",
        {
          // These must match the names in your controller exactly
          bookingId: booking._id,
          packageId: booking.package,
          amount: totalAmount,
          numberOfPeople: booking.numberOfPeople,
          bookingDate: booking.bookingDate,
          userName: booking.userName,
          userEmail: booking.userEmail,
          userPhone: booking.userPhone,
          userAddress: booking.userAddress,
        },
        { withCredentials: true },
      );

      if (res.data && res.data.paymentUrl) {
        window.location.href = res.data.paymentUrl;
      } else {
        alert("Payment initiation failed. Please try again.");
      }
    } catch (error) {
      console.error("Khalti Error:", error.response?.data || error.message);
      // This will now show the specific error from your backend
      alert(
        "Error: " +
          (error.response?.data?.error ||
            "Could not connect to payment gateway"),
      );
    }
  };

  if (!booking || !packageData) {
    return (
      <div
        style={{
          textAlign: "center",
          marginTop: "100px",
          fontFamily: "Montserrat",
        }}
      >
        <h3>Loading your booking details...</h3>
        <p>If you aren't redirected, please check "My Bookings".</p>
        <button
          onClick={() => navigate("/my-bookings")}
          style={{
            padding: "10px 20px",
            backgroundColor: "#2ecc71",
            color: "#fff",
            border: "none",
            borderRadius: "5px",
            cursor: "pointer",
          }}
        >
          Go to My Bookings
        </button>
      </div>
    );
  }

  const totalAmount = packageData.price * booking.numberOfPeople;

  const getFormattedBookingDate = () => {
    const rawDate = booking.bookingDate;
    if (!rawDate) return "N/A";
    let dateObj = new Date(rawDate);
    if (dateObj.toString() === "Invalid Date") {
      const timestamp = Number(rawDate);
      if (!isNaN(timestamp)) {
        dateObj = new Date(timestamp);
      }
    }
    if (dateObj.toString() === "Invalid Date") return "Invalid Date";
    const year = dateObj.getFullYear();
    const month = String(dateObj.getMonth() + 1).padStart(2, "0");
    const day = String(dateObj.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  return (
    <>
      <div
        id="booking-details"
        style={{
          maxWidth: "800px",
          margin: "50px auto",
          padding: "50px",
          backgroundColor: "#f9f9f9",
          borderRadius: "12px",
          boxShadow: "0 0 40px rgba(0, 0, 0, 0.2)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          fontFamily: "'Montserrat', sans-serif",
          position: "relative",
        }}
      >
        {/* Title */}
        <div style={{ textAlign: "center", marginBottom: "30px" }}>
          <h1
            style={{ fontSize: "28px", fontWeight: "bold", color: "#2ecc71" }}
          >
            Explore Nepal
          </h1>
        </div>
        {/* Panels Container */}
        <div
          style={{
            width: "100%",
            display: "flex",
            gap: "30px",
          }}
        >
          {/* Left Panel */}
          <div
            style={{
              width: "48%",
              background: "#fff",
              padding: "20px",
              borderRadius: "10px",
              boxShadow: "0 4px 8px rgba(0, 0, 0, 0.1)",
            }}
          >
            <h2
              style={{
                fontSize: "22px",
                color: "#2ecc71",
                marginBottom: "20px",
              }}
            >
              Package: {packageData.packageName}
            </h2>

            {packageData.photos?.length > 0 && (
              <img
                src={packageData.photos[0]}
                alt={packageData.packageName}
                style={{
                  width: "100%",
                  maxHeight: "200px",
                  objectFit: "cover",
                  borderRadius: "10px",
                  marginBottom: "15px",
                }}
              />
            )}

            <p>
              <strong style={{ color: "#2ecc71" }}>Price:</strong> Rs.{" "}
              {packageData.price}
            </p>
            <p>
              <strong>Name:</strong> {booking.userName}
            </p>
            <p>
              <strong>Email:</strong> {booking.userEmail}
            </p>
            <p>
              <strong>Phone:</strong> {booking.userPhone}
            </p>
            <p>
              <strong>Address:</strong> {booking.userAddress || "Not provided"}
            </p>
          </div>

          {/* Right Panel */}
          <div
            style={{
              width: "48%",
              background: "#fff",
              padding: "10px 20px",
              borderRadius: "10px",
              boxShadow: "0 4px 8px rgba(0, 0, 0, 0.1)",
              display: "flex",
              flexDirection: "column",
              height: "40%",
            }}
          >
            <div>
              <h2
                style={{
                  fontSize: "22px",
                  color: "#2ecc71",
                  marginBottom: "20px",
                }}
              >
                Payment Summary
              </h2>
              <p>
                <strong>Booking ID:</strong> {booking.bookingId}
              </p>
              <p>
                <strong>Total People:</strong> {booking.numberOfPeople}
              </p>
              <p>
                <strong>Total Amount:</strong> Rs.{totalAmount}
              </p>
              <p>
                <strong>Package:</strong> {packageData.packageName}
              </p>
              <p>
                <strong>Booking Date:</strong> {getFormattedBookingDate()}
              </p>
              <p>
                <strong>Payment Status:</strong>{" "}
                <span
                  style={{
                    color:
                      paymentStatus.toLowerCase() === "paid"
                        ? "green"
                        : paymentStatus.toLowerCase() === "unpaid"
                          ? "red"
                          : "blue",
                    fontWeight: "bold",
                  }}
                >
                  {paymentStatus || "unpaid"}
                </span>
              </p>
            </div>

            {paymentStatus.toLowerCase() !== "paid" ? (
              <button
                onClick={handleKhaltiPayment}
                style={{
                  marginTop: "20px",
                  padding: "12px",
                  backgroundColor: "#5C2D91", // Khalti official purple
                  color: "#fff",
                  border: "none",
                  borderRadius: "8px",
                  fontSize: "16px",
                  fontWeight: "bold",
                  cursor: "pointer",
                  width: "100%",
                }}
              >
                Pay with Khalti
              </button>
            ) : (
              <div
                style={{
                  marginTop: "20px",
                  color: "#27ae60",
                  fontWeight: "bold",
                }}
              >
                Payment Completed ✅
              </div>
            )}
          </div>
        </div>{" "}
        {/* <- closes the two-panel wrapper */}
        {/* Bottom-right Buttons */}
        <div
          className="no-print"
          style={{
            position: "absolute",
            bottom: "20px",
            right: "20px",
            display: "flex",
            gap: "10px",
            zIndex: 10,
          }}
        >
          <button
            onClick={() => window.print()}
            style={{
              padding: "10px 14px",
              backgroundColor: "#27ae60",
              color: "#fff",
              border: "none",
              borderRadius: "5px",
              cursor: "pointer",
              fontWeight: "bold",
              display: "flex",
              alignItems: "center",
              gap: "6px",
            }}
          >
            <PrintIcon />
            Print
          </button>
          <button
            onClick={async () => {
              const shareData = {
                title: "Booking Details",
                text: `Booking ID: ${booking.bookingId}, Package: ${packageData.packageName}, Payment Status: ${paymentStatus}`,
                url: window.location.href,
              };
              try {
                if (navigator.share) {
                  await navigator.share(shareData);
                } else {
                  await navigator.clipboard.writeText(
                    `${shareData.text} - ${shareData.url}`,
                  );
                  alert("Booking details copied to clipboard");
                }
              } catch (err) {
                alert("Error sharing booking details");
              }
            }}
            style={{
              padding: "10px 14px",
              backgroundColor: "#2980b9",
              color: "#fff",
              border: "none",
              borderRadius: "5px",
              cursor: "pointer",
              fontWeight: "bold",
              display: "flex",
              alignItems: "center",
              gap: "6px",
            }}
          >
            <ShareIcon />
            Share
          </button>
        </div>
      </div>
    </>
  );
};

export default BookingDetails;
