const mongoose = require("mongoose");

const QuizAttempt = require("../models/QuizAttempt");
const UserAnswer = require("../models/UserAnswer");

// Get quiz result by attempt ID
const getQuizResult = async (req, res) => {
    try {
        const { attemptId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(attemptId)) {
            return res.status(400).json({
                message: "Invalid attempt ID"
            });
        }

        const attempt = await QuizAttempt.findOne({
            _id: attemptId,
            user: req.user.id,
            status: { $in: ["completed", "expired"] }
        }).populate({
            path: "quiz",
            select: "title totalQuestions timePerQuestion",
            populate: {
                path: "category",
                select: "name"
            }
        });

        if (!attempt) {
            return res.status(404).json({
                message: "Quiz result not found"
            });
        }

        const answers = await UserAnswer.find({
            attempt: attempt._id,
            user: req.user.id
        })
            .populate({
                path: "question",
                select: "question options difficulty source sourceUrl"
            })
            .sort({ createdAt: 1 });

        return res.status(200).json({
            message: "Quiz result retrieved successfully",
            result: {
                attemptId: attempt._id,
                quiz: attempt.quiz,
                score: attempt.score,
                totalQuestions: attempt.totalQuestions,
                correctAnswers: attempt.correctAnswers,
                wrongAnswers: attempt.wrongAnswers,
                unanswered: attempt.unanswered,
                timeTaken: attempt.timeTaken,
                completedAt: attempt.completedAt,
                status: attempt.status,
                answers
            }
        });

    } catch (error) {
        console.error("Get Quiz Result Error:", error.message);

        return res.status(500).json({
            message: "Failed to retrieve quiz result"
        });
    }
};


// Get user's quiz history
const getQuizHistory = async (req, res) => {
    try {
        const attempts = await QuizAttempt.find({
            user: req.user.id,
            status: { $in: ["completed", "expired"] }
        })
            .populate({
                path: "quiz",
                select: "title totalQuestions timePerQuestion",
                populate: {
                    path: "category",
                    select: "name"
                }
            })
            .sort({ completedAt: -1 });

        return res.status(200).json({
            message: "Quiz history retrieved successfully",
            total: attempts.length,

            history: attempts.map((attempt) => ({
                attemptId: attempt._id,
                quiz: attempt.quiz,
                score: attempt.score,
                totalQuestions: attempt.totalQuestions,
                correctAnswers: attempt.correctAnswers,
                wrongAnswers: attempt.wrongAnswers,
                unanswered: attempt.unanswered,
                timeTaken: attempt.timeTaken,
                completedAt: attempt.completedAt,
                status: attempt.status
            }))
        });

    } catch (error) {
        console.error("Get Quiz History Error:", error.message);

        return res.status(500).json({
            message: "Failed to retrieve quiz history"
        });
    }
};


module.exports = {
    getQuizResult,
    getQuizHistory
};