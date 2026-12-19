const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
    addBookmark,
    getBookmarks,
    removeBookmark
} = require("../controllers/bookmarkController");

// Add bookmark
router.post("/", protect, addBookmark);

// Get all bookmarks
router.get("/", protect, getBookmarks);

// Remove bookmark
router.delete("/:questionId", protect, removeBookmark);

module.exports = router;