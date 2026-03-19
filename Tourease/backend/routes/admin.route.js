const express = require("express");
const router = express.Router();

// Combined: Only one 'const' for these two functions
const { getAdminDashboardStats, addDestination } = require("../controller/admin.controller");

// Combined: Only one 'const' for these two middleware
const { protectRoute, restrictToAdmin } = require("../middleware/protectRoute");

router.get("/dashboard", protectRoute, restrictToAdmin, getAdminDashboardStats);
router.post("/add-destination", protectRoute, restrictToAdmin, addDestination);

module.exports = router;