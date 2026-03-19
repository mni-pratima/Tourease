const mongoose = require("mongoose");
const Destination = require("../model/Destination");
const User = require("../model/User");
const Review = require("../model/Review.js");

// Add a new destination
const addDestination = async (req, res) => {
  try {
    const { placeName, location, information, category } = req.body;

    // Validate required fields
    if (!placeName || !location || !information || !category) {
      return res.status(400).json({ error: "All fields are required" });
    }

    // Validate uploaded photos
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: "At least one photo is required" });
    }

    const photos = req.files.map((file) => file.path); // Extract uploaded photo paths
    const createdBy = req.user._id; // Assuming `req.user` contains the logged-in user's details

    const newDestination = new Destination({
      placeName,
      location,
      photos,
      information,
      category,
      createdBy,
    });

    await newDestination.save();
    res
      .status(201)
      .json({
        message: "Destination added successfully",
        destination: newDestination,
      });
  } catch (error) {
    console.error("Error adding destination:", error);
    res
      .status(500)
      .json({ error: "Internal server error", details: error.message });
  }
};

// Get all destinations
const getAllDestinations = async (req, res) => {
  try {
    const destinations = await Destination.find().populate(
      "createdBy",
      "name email",
    );
    res.json(destinations);
  } catch (error) {
    console.error("Error fetching destinations:", error);
    res
      .status(500)
      .json({ error: "Internal server error", details: error.message });
  }
};

const getAdminDestinations = async (req, res) => {
  try {
    const userId = req.user._id; // Assuming `req.user` contains the logged-in user's details
    const destinations = await Destination.find({ createdBy: userId }).populate(
      "createdBy",
      "name email",
    );
    res.json(destinations);
  } catch (error) {
    console.error("Error fetching admin destinations:", error);
    res
      .status(500)
      .json({ error: "Internal server error", details: error.message });
  }
};

// Get details of a specific destination by ID
const getDestinationDetail = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate if the ID is a valid ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid destination ID" });
    }

    const destination = await Destination.findById(id)
      .populate("reviews.user", "name") // Populate user details for reviews
      .populate("createdBy", "name email");

    if (!destination) {
      return res.status(404).json({ error: "Destination not found" });
    }

    res.json(destination);
  } catch (error) {
    console.error("Error fetching destination details:", error);
    res
      .status(500)
      .json({ error: "Internal server error", details: error.message });
  }
};

// Add a review to a destination
const addReview = async (req, res) => {
  try {
    const { id } = req.params;
    const { rating, comment } = req.body;
    const userId = req.user._id;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid destination ID format" });
    }

    // 1. Create a separate Review document
    // This avoids "Destination validation failed" because we aren't saving the destination doc
    const newReview = new Review({
      destination: id,
      user: userId,
      rating: Number(rating),
      comment: comment,
    });

    await newReview.save();

    // 2. If you need to keep a count or reference on the destination,
    // use findByIdAndUpdate to bypass full document validation
    await Destination.findByIdAndUpdate(id, {
      $push: { reviews: newReview._id },
    });

    res.status(201).json({
      message: "Review added successfully!",
      review: newReview,
    });
  } catch (error) {
    console.error("Save Error:", error.message);
    res.status(500).json({ error: "Internal server error: " + error.message });
  }
};
// Edit a destination
const editDestination = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    // Validate if the ID is a valid ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid destination ID" });
    }

    const destination = await Destination.findById(id);
    if (!destination) {
      return res.status(404).json({ error: "Destination not found" });
    }

    // Update photos if new ones are uploaded
    if (req.files && req.files.length > 0) {
      updates.photos = req.files.map((file) => file.path);
    }

    // Update fields
    Object.assign(destination, updates);
    await destination.save();

    res.json({ message: "Destination updated successfully", destination });
  } catch (error) {
    console.error("Error editing destination:", error);
    res
      .status(500)
      .json({ error: "Internal server error", details: error.message });
  }
};

// Delete a destination
const deleteDestination = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate if the ID is a valid ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: "Invalid destination ID" });
    }

    const destination = await Destination.findByIdAndDelete(id);
    if (!destination) {
      return res.status(404).json({ error: "Destination not found" });
    }

    res.json({ message: "Destination deleted successfully" });
  } catch (error) {
    console.error("Error deleting destination:", error);
    res
      .status(500)
      .json({ error: "Internal server error", details: error.message });
  }
};

// New function to get top 4 highest rated reviews across all destinations
const getHighestRatedReviews = async (req, res) => {
  try {
    // 1. Query the Review collection directly since that's where your data is
    const reviews = await Review.find()
      .sort({ rating: -1 }) // Sort by highest stars
      .limit(4) // Get top 4
      .populate("user", "fullName email") // Get user details
      .populate("destination", "placeName"); // Get destination details

    // 2. Map the data to the format your frontend expects
    const formattedReviews = reviews.map((review) => ({
      _id: review._id,
      destinationId: review.destination?._id,
      destinationName: review.destination?.placeName || "Unknown",
      rating: review.rating,
      comment: review.comment,
      createdAt: review.createdAt,
      user: {
        name: review.user?.fullName || "Anonymous",
        email: review.user?.email,
      },
    }));

    res.status(200).json(formattedReviews);
  } catch (error) {
    console.error("Fetch Review Error:", error.message);
    res.status(500).json({ error: "Internal server error" });
  }
};

// Export all functions
module.exports = {
  addDestination,
  getAllDestinations,
  getAdminDestinations,
  getDestinationDetail,
  addReview,
  editDestination,
  deleteDestination,
  getHighestRatedReviews,
};
