import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import PrintIcon from "@mui/icons-material/Print";
import ShareIcon from "@mui/icons-material/Share";

const BookingDetails = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const [booking, setBooking] = useState(location.state?.booking || null);
  const [packageData, setPackageData] = useState(location.state?.packageData || null);
  const [paymentStatus, setPaymentStatus] = useState(location.state?.paymentStatus || "unpaid");

  useEffect(() => {
    if (!location.state || !location.state.booking || !location.state.packageData) {
      navigate("/serviceprovider/manage-bills");
      return;
    }

    const fetchBookingDetails = async () => {
      try {
        const bookingId = location.state.booking.bookingId || location.state.booking._id;
        if (!bookingId) return;

        const res = await axios.get(`/api/bookings/bookingId?bookingId=${bookingId}`, { withCredentials: true });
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

  if (!booking || !packageData) {
    return (
      <div style={{ textAlign: "center", marginTop: "50px", fontSize: "18px", color: "red" }}>
        Missing booking details. Please navigate from the Manage Bills page.
      </div>
    );
  }

  const bookingDate = booking.bookingDate
    ? new Date(booking.bookingDate).toLocaleDateString()
    : "N/A";

  const handleShare = async () => {
    const shareData = {
      title: "Booking Details",
      text: `Booking ID: ${booking.bookingId}, Package: ${packageData.packageName}, Payment Status: ${paymentStatus}`,
      url: window.location.href,
    };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(`${shareData.text} - ${shareData.url}`);
        alert("Booking details copied to clipboard");
      }
    } catch (err) {
      alert("Error sharing booking details");
    }
  };

  const InfoRow = ({ label, value }) => (
    <p style={{ marginBottom: "6px" }}>
      <strong style={{ width: "140px", display: "inline-block" }}>{label}:</strong> {value}
    </p>
  );

  const sectionHeaderStyle = {
    borderBottom: "2px solid #2980b9",
    paddingBottom: "5px",
    color: "#2980b9",
    marginBottom: "15px",
    fontSize: "18px",
  };

  return (
    <div
      style={{
        maxWidth: "720px",
        margin: "40px auto",
        padding: "30px",
        fontFamily: "'Montserrat', sans-serif",
        border: "1px solid #ddd",
        borderRadius: "10px",
        boxShadow: "0 0 15px rgba(0,0,0,0.08)",
        backgroundColor: "#fff",
        position: "relative",
      }}
    >
      <div style={{ textAlign: "center", marginBottom: "30px" }}>
  <h1 style={{ fontSize: "26px", fontWeight: "bold", color: "#2ecc71" }}>
    Explore Nepal
  </h1>
  <h2 style={{ fontSize: "20px", color: "#34495e", marginTop: "5px", letterSpacing: "1px" }}>
    Invoice / Bill
  </h2>
</div>

      {/* User Info */}
      <section style={{ marginBottom: "25px" }}>
        <h2 style={sectionHeaderStyle}>User Information</h2>
        <InfoRow label="Name" value={booking.userName ||"N/A"} />
        <InfoRow label="Email" value={booking.userEmail ||"N/A"} />
        <InfoRow label="Phone" value={booking.userPhone||"N/A"} />
        <InfoRow label="Address" value={booking.userAddress ||"Not provided"} />
      </section>

      {/* Package Info */}
      <section style={{ marginBottom: "25px" }}>
        <h2 style={sectionHeaderStyle}>Package Details</h2>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "20px" }}>
          <div style={{ flex: 1 }}>
            <InfoRow label="Package Name" value={packageData.packageName} />
            <InfoRow label="Price per Person" value={`Rs. ${packageData.price}`} />
          </div>
          {packageData.photos?.length > 0 && (
            <img
              src={packageData.photos[0]}
              alt={packageData.packageName}
              style={{
                width: "160px",
                height: "100px",
                objectFit: "cover",
                borderRadius: "10px",
                boxShadow: "0 2px 6px rgba(0,0,0,0.15)"
              }}
            />
          )}
        </div>
      </section>

      {/* Booking Info */}
      <section style={{ marginBottom: "25px" }}>
        <h2 style={sectionHeaderStyle}>Booking Details</h2>
        <InfoRow label="Booking ID" value={booking.bookingId || booking._id || "N/A"} />
        <InfoRow label="Booking Date" value={bookingDate} />
        <InfoRow label="Number of People" value={booking.numberOfPeople || "N/A"} />
        <InfoRow label="Status" value={booking.status || "N/A"} />
      </section>

      {/* Payment Info */}
      <section style={{ marginBottom: "25px" }}>
        <h2 style={sectionHeaderStyle}>Payment Information</h2>
        <InfoRow label="Amount Paid" value={`Rs. ${booking.amountPaid || 0}`} />
        <InfoRow
          label="Payment Status"
          value={
            <span
              style={{
                color:
                  paymentStatus.toLowerCase() === "paid"
                    ? "green"
                    : paymentStatus.toLowerCase() === "unpaid"
                    ? "red"
                    : "orange",
                fontWeight: "bold",
              }}
            >
              {paymentStatus || "N/A"}
            </span>
          }
        />
      </section>

      {/* Action Buttons */}
      <div
        className="no-print"
        style={{
          position: "absolute",
          bottom: "20px",
          right: "20px",
          display: "flex",
          gap: "10px",
        }}
      >
        <button
          onClick={() => window.print()}
          style={{
            padding: "8px 12px",
            backgroundColor: "#27ae60",
            color: "#fff",
            border: "none",
            borderRadius: "6px",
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
          onClick={handleShare}
          style={{
            padding: "8px 12px",
            backgroundColor: "#2980b9",
            color: "#fff",
            border: "none",
            borderRadius: "6px",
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
  );
};

export default BookingDetails;
