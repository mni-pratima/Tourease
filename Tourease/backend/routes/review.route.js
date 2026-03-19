const express = require('express');
const router = express.Router();
const { addReview, getReviewsByDestination } = require('../controller/review.controller');
const { protectRoute } = require('../middleware/protectRoute');

// Fetch reviews for a specific destination
router.get('/:id', getReviewsByDestination);

// Add a new review (Requires login)
router.post('/:id', protectRoute, addReview);

module.exports = router;