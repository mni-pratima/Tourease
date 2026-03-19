import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";

const ReviewCard = ({ review }) => {
  const teal600 = "#0d9488";
  const teal300 = "#5eead4";
  const white = "#ffffff";

  const cardStyle = {
    width: "224px",
    height: "256px",
    perspective: "1000px",
    margin: "0 16px 24px",
    borderRadius: "12px",
    cursor: "pointer",
  };

  const innerStyle = {
    position: "relative",
    width: "100%",
    height: "100%",
    textAlign: "center",
    transition: "transform 0.6s",
    transformStyle: "preserve-3d",
    borderRadius: "12px",
  };

  const frontBackStyle = {
    position: "absolute",
    width: "100%",
    height: "100%",
    backfaceVisibility: "hidden",
    borderRadius: "12px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    padding: "16px",
    boxSizing: "border-box",
    backgroundColor: teal600,
    color: white,
    boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
  };

  const backStyle = {
    ...frontBackStyle,
    transform: "rotateY(180deg)",
  };

  const [flipped, setFlipped] = useState(false);

  return (
    <div
      style={cardStyle}
      onMouseEnter={() => setFlipped(true)}
      onMouseLeave={() => setFlipped(false)}
    >
      <div
        style={{
          ...innerStyle,
          transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)",
        }}
      >
        {/* Front Side */}
        <div style={frontBackStyle}>
          <div
            style={{
              width: "56px",
              height: "56px",
              borderRadius: "50%",
              backgroundColor: teal300,
              marginBottom: "12px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              style={{ height: "32px", width: "32px", color: teal600 }}
              viewBox="0 0 20 20"
              fill="currentColor"
            >
              <path
                fillRule="evenodd"
                d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
                clipRule="evenodd"
              />
            </svg>
          </div>
          <h3 style={{ fontWeight: "700", fontSize: "1rem", marginBottom: "8px" }}>
            {review.user?.name || "Anonymous Traveler"}
          </h3>
          <div style={{ display: "flex", alignItems: "center" }}>
            <span style={{ color: "#fbbf24", fontSize: "1.125rem", marginRight: "8px" }}>
              {'★'.repeat(review.rating)}
            </span>
            <span>({review.rating}/5)</span>
          </div>
        </div>

        {/* Back Side */}
        <div style={backStyle}>
          <p style={{ textAlign: "center", fontSize: "0.875rem", lineHeight: "1.25rem", padding: "0 8px" }}>
            {review.comment}
          </p>
        </div>
      </div>
    </div>
  );
};

const HighestRatedReviews = ({ destinationId }) => {
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        let url = destinationId
          ? `/api/destinations/${destinationId}/highest-rated-review`
          : "/api/destinations/reviews/highest-rated";

        const res = await fetch(url);
        if (!res.ok) throw new Error("Failed to fetch reviews");
        const data = await res.json();

        

        setReviews(data.slice(0, 4));
      } catch (error) {
        toast.error(error.message);
        setReviews([]);
      }
    };

    fetchReviews();
  }, [destinationId]);

  return (
    <div style={{ marginTop: "40px" }}>
      <h2 style={{ fontSize: "1.875rem", fontWeight: "600", textAlign: "center", marginBottom: "24px" }}>
        What Our Customers Say
      </h2>
      <div style={{ display: "flex", justifyContent: "center", flexWrap: "wrap", padding: "0 16px" }}>
        {reviews.length > 0 ? (
          reviews.map((review) => (
            <div key={review._id}>
              <ReviewCard review={review} />
            </div>
          ))
        ) : (
          <div style={{ textAlign: "center" }}>
            <p style={{ color: "#4b5563", marginBottom: "16px" }}>No reviews available yet.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default HighestRatedReviews;
