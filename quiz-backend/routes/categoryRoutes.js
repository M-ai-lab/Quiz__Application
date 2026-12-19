const express = require("express");
const router = express.Router();

const {
    createCategory,
    getCategories
} = require("../controllers/categoryController");

const protect = require("../middleware/authMiddleware");
const admin = require("../middleware/adminMiddleware");

// Only administrators can create categories
router.post("/", protect, admin, createCategory);

// Everyone can view active categories
router.get("/", getCategories);

module.exports = router;