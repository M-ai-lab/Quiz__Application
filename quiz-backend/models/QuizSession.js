const mongoose = require("mongoose");

const quizSessionSchema = new mongoose.Schema(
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

        attempt: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "QuizAttempt",
            required: true
        },

        category: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Category",
            required: true
        },

        questions: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Question"
            }
        ],

        currentQuestionIndex: {
            type: Number,
            default: 0
        },

        questionStartedAt: {
            type: Date,
            default: Date.now
        },

        startedAt: {
            type: Date,
            default: Date.now
        },

        expiresAt: {
            type: Date,
            required: true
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

module.exports = mongoose.model("QuizSession", quizSessionSchema);