const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
    getQuizResult,
    getQuizHistory
} = require("../controllers/resultController");

// Get quiz history
router.get("/history", protect, getQuizHistory);

// Get individual quiz result
router.get("/:attemptId", protect, getQuizResult);

module.exports = router;