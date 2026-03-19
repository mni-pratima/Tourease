const express = require("express");
const router = express.Router();
const Photo = require("../model/Photo");
const cloudinary = require("../utils/cloudinary");
const upload = require("../utils/multer");
const { uploadPhoto, getPhotos, deletePhoto } = require("../controller/photo.controller");

const { protectRoute } = require("../middleware/protectRoute");

// Upload photo
router.post("/upload", upload.single("image"), uploadPhoto);

// Error handling middleware for multer errors
router.use((err, req, res, next) => {
  if (err.name === "MulterError") {
    // Check for invalid file type error code from multer-storage-cloudinary
    if (err.code === "LIMIT_UNEXPECTED_FILE" || err.message.includes("Invalid file type")) {
      return res.status(400).json({ error: "Invalid format" });
    }
    return res.status(400).json({ error: err.message });
  }
  next(err);
});

// Get all photos
router.get("/", getPhotos);

// Delete photo
router.delete("/:id", deletePhoto);


module.exports = router;
