const mongoose = require("mongoose");

const quizAttemptSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        quiz: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Quiz",
            required: true
        },

        score: {
            type: Number,
            default: 0
        },

        totalQuestions: {
            type: Number,
            required: true
        },

        correctAnswers: {
            type: Number,
            default: 0
        },

        wrongAnswers: {
            type: Number,
            default: 0
        },

        unanswered: {
            type: Number,
            default: 0
        },

        timeTaken: {
            type: Number,
            default: 0
        },

        completedAt: {
            type: Date,
            default: null
        },

        status: {
            type: String,
            enum: ["in-progress", "completed", "expired"],
            default: "in-progress"
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("QuizAttempt", quizAttemptSchema);