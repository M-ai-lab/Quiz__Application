const crypto = require("crypto");

// Shuffle answer options
const shuffleOptions = (options) => {
    const shuffled = [...options];

    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));

        [shuffled[i], shuffled[j]] = [
            shuffled[j],
            shuffled[i]
        ];
    }

    return shuffled;
};

// Process external question
const processExternalQuestion = (item, categoryId) => {
    if (!item || !categoryId) {
        throw new Error(
            "Question data and category ID are required"
        );
    }

    if (
        typeof item.question !== "string" ||
        typeof item.correctAnswer !== "string" ||
        !Array.isArray(item.incorrectAnswers)
    ) {
        return null;
    }

    const questionText = item.question.trim();
    const correctAnswer = item.correctAnswer.trim();

    if (
        !questionText ||
        !correctAnswer ||
        item.incorrectAnswers.length !== 3
    ) {
        return null;
    }

    const options = [
        correctAnswer,
        ...item.incorrectAnswers
    ].map(option =>
        typeof option === "string" ? option.trim() : ""
    );

    if (options.some(option => !option)) {
        return null;
    }

    // Check four unique options, ignoring case
    const normalizedOptions = options.map(
        option => option.toLowerCase()
    );

    if (new Set(normalizedOptions).size !== 4) {
        return null;
    }

    if (
        !["easy", "medium", "hard"].includes(item.difficulty)
    ) {
        return null;
    }

    if (!item.source || !item.sourceUrl) {
        return null;
    }

    // Generate a stable external ID
    const externalId = crypto
        .createHash("sha256")
        .update(
            `${item.source}:${questionText.toLowerCase()}`
        )
        .digest("hex");

    return {
        category: categoryId,

        question: questionText,

        options: shuffleOptions(options),

        correctAnswer,

        explanation: "",

        source: item.source,

        sourceUrl: item.sourceUrl,

        difficulty: item.difficulty,

        externalId,

        isActive: true
    };
};

module.exports = {
    processExternalQuestion
};