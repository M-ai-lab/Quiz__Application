const mongoose = require("mongoose");

const userAnswerSchema = new mongoose.Schema(
    {
        attempt: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "QuizAttempt",
            required: true
        },

        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        question: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Question",
            required: true
        },

        selectedAnswer: {
            type: String,
            default: null
        },

        correctAnswer: {
            type: String,
            required: true
        },

        isCorrect: {
            type: Boolean,
            default: false
        },

        isBookmarked: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true
    }
);

// One answer per question per attempt
userAnswerSchema.index(
    { attempt: 1, question: 1 },
    { unique: true }
);

// Faster user answer history queries
userAnswerSchema.index(
    { user: 1, createdAt: -1 }
);

module.exports = mongoose.model("UserAnswer", userAnswerSchema);