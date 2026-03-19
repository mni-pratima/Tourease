const express = require("express");
const router = express.Router();
const { protectRoute } = require("../middleware/protectRoute");
const upload = require("../utils/multer");
const {
  addDestination,
  getAllDestinations,
  getAdminDestinations,
  getDestinationDetail,
  addReview,
  editDestination,
  deleteDestination,
  getHighestRatedReviews, // Import the function
} = require("../controller/destination.controller");

router.post("/add", protectRoute, upload.array("pictures", 5), addDestination);
router.get("/", getAllDestinations);
router.get("/admin", protectRoute, getAdminDestinations);
router.get("/:id", getDestinationDetail);
router.post("/review/:id", protectRoute, addReview);
router.put("/edit/:id", protectRoute, upload.array("photos", 5), editDestination);
router.delete("/:id", protectRoute, deleteDestination);
router.get("/reviews/highest-rated-review", getHighestRatedReviews);

router.get("/reviews/highest-rated", getHighestRatedReviews);

module.exports = router;
