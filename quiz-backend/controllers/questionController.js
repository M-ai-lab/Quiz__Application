const mongoose = require("mongoose");

const Category = require("../models/Category");
const Question = require("../models/Question");

const {
    fetchOpenTDBQuestions
} = require("../services/questionExtractor");

const {
    processExternalQuestion
} = require("../services/questionProcessor");

const validateQuestion = require("../services/questionValidator");

// Import questions from external API into MongoDB
const importExternalQuestions = async (req, res) => {
    try {
        const {
            categoryId,
            apiCategoryId,
            amount = 50,
            difficulty
        } = req.body;

        // Validate MongoDB category ID
        if (
            !categoryId ||
            !mongoose.Types.ObjectId.isValid(categoryId)
        ) {
            return res.status(400).json({
                message: "Valid MongoDB category ID is required"
            });
        }

        // Validate API category ID
        if (
            apiCategoryId !== undefined &&
            (
                !Number.isInteger(apiCategoryId) ||
                apiCategoryId < 9 ||
                apiCategoryId > 32
            )
        ) {
            return res.status(400).json({
                message: "Invalid OpenTDB category ID"
            });
        }

        // Validate amount
        if (
            !Number.isInteger(amount) ||
            amount < 1 ||
            amount > 50
        ) {
            return res.status(400).json({
                message: "Amount must be between 1 and 50"
            });
        }

        // Validate difficulty
        if (
            difficulty &&
            !["easy", "medium", "hard"].includes(difficulty)
        ) {
            return res.status(400).json({
                message: "Invalid difficulty"
            });
        }

        // Find active MongoDB category
        const category = await Category.findOne({
            _id: categoryId,
            isActive: true
        });

        if (!category) {
            return res.status(404).json({
                message: "Active category not found"
            });
        }

        // Fetch questions from OpenTDB
        const externalQuestions = await fetchOpenTDBQuestions({
            amount,
            category: apiCategoryId,
            difficulty
        });

        const validQuestions = [];

        for (const item of externalQuestions) {
            try {
                const processedQuestion = processExternalQuestion(
                    item,
                    category._id
                );

                if (
                    processedQuestion &&
                    validateQuestion(processedQuestion)
                ) {
                    validQuestions.push(processedQuestion);
                }
            } catch (error) {
                console.error(
                    "Question Processing Error:",
                    error.message
                );
            }
        }

        if (validQuestions.length === 0) {
            return res.status(200).json({
                message: "No valid questions found",
                source: "Open Trivia Database",
                fetched: externalQuestions.length,
                valid: 0,
                inserted: 0,
                existing: 0
            });
        }

        // Prevent duplicate questions
        const operations = validQuestions.map((question) => ({
            updateOne: {
                filter: {
                    source: question.source,
                    externalId: question.externalId
                },
                update: {
                    $setOnInsert: question
                },
                upsert: true
            }
        }));

        const result = await Question.bulkWrite(operations);

        return res.status(200).json({
            message: "External questions processed successfully",
            source: "Open Trivia Database",
            category: category.name,
            fetched: externalQuestions.length,
            valid: validQuestions.length,
            inserted: result.upsertedCount,
            existing: validQuestions.length - result.upsertedCount
        });

    } catch (error) {
        console.error("Question Import Error:", error.message);

        return res.status(502).json({
            message: "Failed to fetch or import external questions"
        });
    }
};

module.exports = {
    importExternalQuestions
};