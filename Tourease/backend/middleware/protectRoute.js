const jwt = require("jsonwebtoken");
const User = require("../model/User");

const protectRoute = async (req, res, next) => {
  try {
    // Check token in cookies or Authorization header
    let token = req.cookies.jwt;

    if (!token && req.headers.authorization && req.headers.authorization.startsWith("Bearer ")) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return res.status(401).json({ error: "Not Authorized, Login Again" });
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id).select("-password"); // Retrieve user info

      // Use role from user document instead of hardcoding email
      if (req.user && req.user.role) {
        
        // role is already set in user document
      } else if (req.user && req.user.email === "admin@gmail.com") {
        // fallback for legacy admin email check
        req.user.role = "admin";
      }

      next();
    } catch (verifyError) {
      console.error("JWT verification error:", verifyError);
      if (verifyError.name === "TokenExpiredError") {
        return res.status(401).json({ error: "Token expired, please login again" });
      }
      return res.status(400).json({ error: "Invalid token" });
    }
  } catch (err) {
    console.error("protectRoute middleware error:", err.message);
    return res.status(500).json({ error: "Internal server error" });
  }
};

// New function to check for Admin or Service Provider roles
const restrictToAdmin = (req, res, next) => {
  // Check if the user exists and has the correct role
  if (req.user && (req.user.role === "admin" || req.user.role === "serviceprovider")) {
    next(); // Access granted
  } else {
    return res.status(403).json({ error: "Access denied. Admins only" });
  }
};
module.exports = { protectRoute, restrictToAdmin };


