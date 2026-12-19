const mongoose = require("mongoose");

const validateQuestion = (question) => {
    if (!question || typeof question !== "object") {
        return false;
    }

    // Validate category
    if (
        !question.category ||
        !mongoose.Types.ObjectId.isValid(question.category)
    ) {
        return false;
    }

    // Validate question text
    if (
        typeof question.question !== "string" ||
        !question.question.trim()
    ) {
        return false;
    }

    // Validate correct answer
    if (
        typeof question.correctAnswer !== "string" ||
        !question.correctAnswer.trim()
    ) {
        return false;
    }

    // Validate source information
    if (
        typeof question.source !== "string" ||
        !question.source.trim() ||
        typeof question.sourceUrl !== "string" ||
        !question.sourceUrl.startsWith("https://")
    ) {
        return false;
    }

    // Validate options
    if (
        !Array.isArray(question.options) ||
        question.options.length !== 4
    ) {
        return false;
    }

    if (
        question.options.some(
            option =>
                typeof option !== "string" ||
                !option.trim()
        )
    ) {
        return false;
    }

    const normalizedOptions = question.options.map(
        option => option.trim().toLowerCase()
    );

    if (new Set(normalizedOptions).size !== 4) {
        return false;
    }

    // Correct answer must exist in options
    if (!question.options.includes(question.correctAnswer)) {
        return false;
    }

    // Validate difficulty
    if (
        !["easy", "medium", "hard"].includes(
            question.difficulty
        )
    ) {
        return false;
    }

    // Validate external ID
    if (
        typeof question.externalId !== "string" ||
        !question.externalId.trim()
    ) {
        return false;
    }

    return true;
};

module.exports = validateQuestion;