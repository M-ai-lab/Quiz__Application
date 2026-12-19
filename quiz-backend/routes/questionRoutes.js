const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const admin = require("../middleware/adminMiddleware");

const {
    importExternalQuestions
} = require("../controllers/questionController");

// Import questions from external APIs (Admin only)
router.post(
    "/import",
    protect,
    admin,
    importExternalQuestions
);

module.exports = router;