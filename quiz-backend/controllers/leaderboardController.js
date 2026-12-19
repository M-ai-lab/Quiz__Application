const QuizAttempt = require("../models/QuizAttempt");

// Get overall leaderboard
const getLeaderboard = async (req, res) => {
    try {
        const leaderboard = await QuizAttempt.aggregate([
            {
                $match: {
                    status: "completed",
                    totalQuestions: { $gt: 0 }
                }
            },
            {
                $group: {
                    _id: "$user",

                    totalQuizzes: {
                        $sum: 1
                    },

                    totalScore: {
                        $sum: "$score"
                    },

                    totalCorrectAnswers: {
                        $sum: "$correctAnswers"
                    },

                    totalQuestions: {
                        $sum: "$totalQuestions"
                    },

                    averagePercentage: {
                        $avg: {
                            $multiply: [
                                {
                                    $divide: [
                                        "$score",
                                        "$totalQuestions"
                                    ]
                                },
                                100
                            ]
                        }
                    }
                }
            },
            {
                $sort: {
                    averagePercentage: -1,
                    totalCorrectAnswers: -1,
                    totalQuizzes: -1
                }
            },
            {
                $limit: 100
            },
            {
                $lookup: {
                    from: "users",
                    localField: "_id",
                    foreignField: "_id",
                    as: "user"
                }
            },
            {
                $unwind: "$user"
            },
            {
                $project: {
                    _id: 0,
                    userId: "$user._id",
                    name: "$user.name",
                    totalQuizzes: 1,
                    totalScore: 1,
                    totalCorrectAnswers: 1,
                    totalQuestions: 1,
                    averagePercentage: {
                        $round: ["$averagePercentage", 2]
                    }
                }
            }
        ]);

        return res.status(200).json({
            message: "Leaderboard retrieved successfully",
            total: leaderboard.length,
            leaderboard
        });

    } catch (error) {
        console.error("Leaderboard Error:", error.message);

        return res.status(500).json({
            message: "Failed to retrieve leaderboard"
        });
    }
};

module.exports = {
    getLeaderboard
};