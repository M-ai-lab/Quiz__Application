const express = require("express");
const router = express.Router();

const {
    register,
    login,
    getProfile
} = require("../controllers/authController");

const protect = require("../middleware/authMiddleware");

// Registration
router.post("/register", register);

// Login
router.post("/login", login);

// Protected user profile
router.get("/profile", protect, getProfile);

module.exports = router;