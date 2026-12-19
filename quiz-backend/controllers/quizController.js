const mongoose = require("mongoose");

const Category = require("../models/Category");
const Question = require("../models/Question");
const Quiz = require("../models/Quiz");
const QuizSession = require("../models/QuizSession");
const QuizAttempt = require("../models/QuizAttempt");
const UserAnswer = require("../models/UserAnswer");

// Generate a quiz with random questions
const generateQuiz = async (req, res) => {
    try {
        const { categoryId } = req.body;

        if (
            !categoryId ||
            !mongoose.Types.ObjectId.isValid(categoryId)
        ) {
            return res.status(400).json({
                message: "Valid category ID is required"
            });
        }

        const category = await Category.findOne({
            _id: categoryId,
            isActive: true
        });

        if (!category) {
            return res.status(404).json({
                message: "Active category not found"
            });
        }

        // Fetch 15 random active questions from MongoDB
        const questions = await Question.aggregate([
            {
                $match: {
                    category: new mongoose.Types.ObjectId(categoryId),
                    isActive: true
                }
            },
            {
                $sample: {
                    size: 15
                }
            },
            {
                $project: {
                    question: 1,
                    options: 1,
                    difficulty: 1
                }
            }
        ]);

        if (questions.length < 15) {
            return res.status(400).json({
                message: "Not enough questions available",
                available: questions.length,
                required: 15
            });
        }

        const quiz = await Quiz.create({
            title: `${category.name} Quiz`,
            category: category._id,
            questions: questions.map(q => q._id),
            totalQuestions: 15,
            timePerQuestion: 30,
            isActive: true
        });

        return res.status(201).json({
            message: "Quiz generated successfully",
            quiz: {
                id: quiz._id,
                title: quiz.title,
                category: category.name,
                totalQuestions: quiz.totalQuestions,
                timePerQuestion: quiz.timePerQuestion,
                questions
            }
        });

    } catch (error) {
        console.error("Quiz Generation Error:", error.message);

        return res.status(500).json({
            message: "Failed to generate quiz"
        });
    }
};


// Start a quiz session
const startQuiz = async (req, res) => {
    try {
        const { quizId } = req.body;

        if (
            !quizId ||
            !mongoose.Types.ObjectId.isValid(quizId)
        ) {
            return res.status(400).json({
                message: "Valid quiz ID is required"
            });
        }

        const quiz = await Quiz.findOne({
            _id: quizId,
            isActive: true
        });

        if (!quiz) {
            return res.status(404).json({
                message: "Quiz not found"
            });
        }

        if (
            quiz.questions.length !== quiz.totalQuestions ||
            quiz.totalQuestions <= 0 ||
            quiz.timePerQuestion <= 0
        ) {
            return res.status(400).json({
                message: "Quiz configuration is invalid"
            });
        }

        const now = new Date();

        const attempt = await QuizAttempt.create({
            user: req.user.id,
            quiz: quiz._id,
            totalQuestions: quiz.totalQuestions,
            status: "in-progress"
        });

        const session = await QuizSession.create({
            user: req.user.id,
            quiz: quiz._id,
            attempt: attempt._id,
            category: quiz.category,
            questions: quiz.questions,
            currentQuestionIndex: 0,
            questionStartedAt: now,
            startedAt: now,
            expiresAt: new Date(
                now.getTime() +
                quiz.totalQuestions *
                quiz.timePerQuestion *
                1000
            ),
            status: "in-progress"
        });

        const firstQuestion = await Question.findOne({
            _id: session.questions[0],
            isActive: true
        }).select("question options difficulty");

        if (!firstQuestion) {
            await QuizSession.findByIdAndDelete(session._id);
            await QuizAttempt.findByIdAndDelete(attempt._id);

            return res.status(404).json({
                message: "Quiz question not found"
            });
        }

        return res.status(201).json({
            message: "Quiz session started successfully",
            session: {
                sessionId: session._id,
                attemptId: attempt._id,
                quizId: quiz._id,
                currentQuestionIndex: 0,
                totalQuestions: quiz.totalQuestions,
                timePerQuestion: quiz.timePerQuestion,
                questionStartedAt: session.questionStartedAt,
                expiresAt: session.expiresAt,
                question: firstQuestion
            }
        });

    } catch (error) {
        console.error("Start Quiz Error:", error.message);

        return res.status(500).json({
            message: "Failed to start quiz session"
        });
    }
};


// Submit an answer
const submitAnswer = async (req, res) => {
    try {
        const { sessionId, selectedAnswer } = req.body;

        if (
            !sessionId ||
            !mongoose.Types.ObjectId.isValid(sessionId)
        ) {
            return res.status(400).json({
                message: "Valid session ID is required"
            });
        }

        const session = await QuizSession.findOne({
            _id: sessionId,
            user: req.user.id,
            status: "in-progress"
        });

        if (!session) {
            return res.status(404).json({
                message: "Active quiz session not found"
            });
        }

        const quiz = await Quiz.findById(session.quiz);

        if (!quiz) {
            return res.status(404).json({
                message: "Quiz not found"
            });
        }

        const attempt = await QuizAttempt.findOne({
            _id: session.attempt,
            user: req.user.id,
            status: "in-progress"
        });

        if (!attempt) {
            return res.status(404).json({
                message: "Active quiz attempt not found"
            });
        }

        const now = new Date();

        // Check overall quiz expiry
        if (now >= session.expiresAt) {

            for (
                let i = session.currentQuestionIndex;
                i < session.questions.length;
                i++
            ) {
                const question = await Question.findById(
                    session.questions[i]
                );

                if (!question) {
                    attempt.unanswered += 1;
                    continue;
                }

                const existingAnswer = await UserAnswer.findOne({
                    attempt: attempt._id,
                    question: question._id
                });

                if (!existingAnswer) {
                    await UserAnswer.create({
                        attempt: attempt._id,
                        user: req.user.id,
                        question: question._id,
                        selectedAnswer: null,
                        correctAnswer: question.correctAnswer,
                        isCorrect: false
                    });

                    attempt.unanswered += 1;
                }
            }

            session.currentQuestionIndex = session.questions.length;
            session.status = "expired";

            attempt.score = attempt.correctAnswers;
            attempt.status = "expired";
            attempt.completedAt = now;

            const maximumTime =
                quiz.totalQuestions * quiz.timePerQuestion;

            attempt.timeTaken = Math.min(
                Math.round((now - session.startedAt) / 1000),
                maximumTime
            );

            await attempt.save();
            await session.save();

            return res.status(200).json({
                message: "Quiz time expired",
                completed: true,
                result: {
                    score: attempt.score,
                    totalQuestions: attempt.totalQuestions,
                    correctAnswers: attempt.correctAnswers,
                    wrongAnswers: attempt.wrongAnswers,
                    unanswered: attempt.unanswered,
                    timeTaken: attempt.timeTaken
                }
            });
        }

        const questionId =
            session.questions[session.currentQuestionIndex];

        if (!questionId) {
            return res.status(400).json({
                message: "Invalid question position"
            });
        }

        const question = await Question.findById(questionId);

        if (!question) {
            return res.status(404).json({
                message: "Question not found"
            });
        }

        // Prevent duplicate submissions
        const existingAnswer = await UserAnswer.findOne({
            attempt: attempt._id,
            question: question._id
        });

        if (existingAnswer) {
            return res.status(409).json({
                message: "Answer already submitted for this question"
            });
        }

        // Check individual question timer
        const elapsedSeconds =
            (now - session.questionStartedAt) / 1000;

        const timeExpired =
            elapsedSeconds >= quiz.timePerQuestion;

        if (!timeExpired) {
            if (
                typeof selectedAnswer !== "string" ||
                !question.options.includes(selectedAnswer.trim())
            ) {
                return res.status(400).json({
                    message: "Please select a valid answer"
                });
            }
        }

        const finalAnswer = timeExpired
            ? null
            : selectedAnswer.trim();

        const isCorrect =
            finalAnswer !== null &&
            finalAnswer === question.correctAnswer;

        // Save answer in MongoDB
        await UserAnswer.create({
            attempt: attempt._id,
            user: req.user.id,
            question: question._id,
            selectedAnswer: finalAnswer,
            correctAnswer: question.correctAnswer,
            isCorrect
        });

        // Update score
        if (isCorrect) {
            attempt.correctAnswers += 1;
        } else if (finalAnswer === null) {
            attempt.unanswered += 1;
        } else {
            attempt.wrongAnswers += 1;
        }

        attempt.score = attempt.correctAnswers;

        // Move to next question
        session.currentQuestionIndex += 1;

        const isCompleted =
            session.currentQuestionIndex >= session.questions.length;

        if (isCompleted) {
            session.status = "completed";

            attempt.status = "completed";
            attempt.completedAt = now;
            attempt.timeTaken = Math.min(
                Math.round((now - session.startedAt) / 1000),
                quiz.totalQuestions * quiz.timePerQuestion
            );

            await attempt.save();
            await session.save();

            return res.status(200).json({
                message: "Quiz completed successfully",
                completed: true,
                result: {
                    score: attempt.score,
                    totalQuestions: attempt.totalQuestions,
                    correctAnswers: attempt.correctAnswers,
                    wrongAnswers: attempt.wrongAnswers,
                    unanswered: attempt.unanswered,
                    timeTaken: attempt.timeTaken
                }
            });
        }

        // Start timer for next question
        session.questionStartedAt = now;

        await attempt.save();
        await session.save();

        const nextQuestion = await Question.findById(
            session.questions[session.currentQuestionIndex]
        ).select("question options difficulty");

        if (!nextQuestion) {
            return res.status(404).json({
                message: "Next question not found"
            });
        }

        return res.status(200).json({
            message: timeExpired
                ? "Time expired. Moving to next question."
                : "Answer submitted successfully",
            correct: isCorrect,
            completed: false,
            currentQuestionIndex: session.currentQuestionIndex,
            totalQuestions: session.questions.length,
            timePerQuestion: quiz.timePerQuestion,
            questionStartedAt: session.questionStartedAt,
            question: nextQuestion
        });

    } catch (error) {
        console.error("Submit Answer Error:", error.message);

        if (error.code === 11000) {
            return res.status(409).json({
                message: "Answer already submitted for this question"
            });
        }

        return res.status(500).json({
            message: "Failed to submit answer"
        });
    }
};


module.exports = {
    generateQuiz,
    startQuiz,
    submitAnswer
};