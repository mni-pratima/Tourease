const Review = require("../model/Review");

const addReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const { id } = req.params; // This is the destination ID from the URL

    // Check if user is authenticated (provided by your protectRoute middleware)
    if (!req.user) {
      return res.status(401).json({ error: "Unauthorized: Please log in" });
    }

    if (!rating || !comment) {
      return res.status(400).json({ error: "Rating and comment are required" });
    }

    const newReview = new Review({
      destination: id,
      user: req.user._id,
      rating,
      comment,
    });

    await newReview.save();
    res.status(201).json({ success: "Review submitted!", review: newReview });
  } catch (error) {
    console.error("Review Error:", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

const getReviewsByDestination = async (req, res) => {
  try {
    const { id } = req.params;
    // Find reviews and pull in the user's name
    const reviews = await Review.find({ destination: id }).populate("user", "username");
    res.status(200).json(reviews);
  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
};

module.exports = { addReview, getReviewsByDestination };