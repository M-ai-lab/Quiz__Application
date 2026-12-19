const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
    generateQuiz,
    startQuiz,
    submitAnswer
} = require("../controllers/quizController");

// Generate random quiz
router.post("/generate", protect, generateQuiz);

// Start quiz session
router.post("/start", protect, startQuiz);

// Submit answer and move to next question
router.post("/submit", protect, submitAnswer);

module.exports = router;