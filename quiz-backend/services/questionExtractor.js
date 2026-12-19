const axios = require("axios");
const he = require("he");

const fetchOpenTDBQuestions = async ({
    amount = 50,
    category,
    difficulty
} = {}) => {
    try {
        if (!Number.isInteger(amount) || amount < 1 || amount > 50) {
            throw new Error("Amount must be between 1 and 50");
        }

        if (
            difficulty &&
            !["easy", "medium", "hard"].includes(difficulty)
        ) {
            throw new Error("Invalid difficulty");
        }

        const params = {
            amount,
            type: "multiple"
        };

        if (category) {
            params.category = category;
        }

        if (difficulty) {
            params.difficulty = difficulty;
        }

        const response = await axios.get(
            "https://opentdb.com/api.php",
            {
                params,
                timeout: 20000
            }
        );

        const data = response.data;

        if (!data || !Array.isArray(data.results)) {
            throw new Error("Invalid response received from OpenTDB");
        }

        if (data.response_code !== 0) {
            const errors = {
                1: "Not enough questions available for this selection",
                2: "Invalid API parameters",
                3: "Session token not found",
                4: "All questions already retrieved",
                5: "Rate limit exceeded"
            };

            throw new Error(
                errors[data.response_code] ||
                `OpenTDB error code: ${data.response_code}`
            );
        }

        return data.results.map((item) => ({
            question: he.decode(item.question).trim(),

            correctAnswer: he.decode(
                item.correct_answer
            ).trim(),

            incorrectAnswers: item.incorrect_answers.map(
                answer => he.decode(answer).trim()
            ),

            category: he.decode(item.category).trim(),

            difficulty: item.difficulty,

            source: "Open Trivia Database",

            sourceUrl: "https://opentdb.com/"
        }));

    } catch (error) {
        console.error(
            "OpenTDB Fetch Error:",
            error.message
        );

        throw error;
    }
};

module.exports = {
    fetchOpenTDBQuestions
};