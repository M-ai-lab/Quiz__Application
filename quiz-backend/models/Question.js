const mongoose = require("mongoose");

const questionSchema = new mongoose.Schema(
    {
        category: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Category",
            required: true,
            index: true
        },

        question: {
            type: String,
            required: true,
            trim: true
        },

        options: {
            type: [String],
            required: true,
            validate: {
                validator: function (value) {
                    if (!Array.isArray(value) || value.length !== 4) {
                        return false;
                    }

                    const normalized = value.map(
                        option => option.trim().toLowerCase()
                    );

                    return normalized.every(Boolean) &&
                        new Set(normalized).size === 4;
                },
                message: "A question must have four unique options"
            }
        },

        correctAnswer: {
            type: String,
            required: true,
            trim: true
        },

        explanation: {
            type: String,
            default: ""
        },

        source: {
            type: String,
            required: true,
            trim: true
        },

        sourceUrl: {
            type: String,
            required: true
        },

        difficulty: {
            type: String,
            enum: ["easy", "medium", "hard"],
            default: "medium"
        },

        externalId: {
            type: String,
            required: true
        },

        isActive: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

// Prevent duplicate external questions
questionSchema.index(
    { source: 1, externalId: 1 },
    { unique: true }
);

// Ensure correct answer belongs to options
questionSchema.pre("validate", function () {
    if (
        Array.isArray(this.options) &&
        this.correctAnswer &&
        !this.options.includes(this.correctAnswer)
    ) {
        this.invalidate(
            "correctAnswer",
            "Correct answer must be one of the options"
        );
    }
});

module.exports = mongoose.model("Question", questionSchema);