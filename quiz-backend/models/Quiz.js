const mongoose = require("mongoose");

const quizSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true
        },

        category: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Category",
            required: true
        },

        questions: {
            type: [
                {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "Question"
                }
            ],
            validate: [
                {
                    validator: function (value) {
                        return value.length === this.totalQuestions;
                    },
                    message: "Question count must match totalQuestions"
                },
                {
                    validator: function (value) {
                        return new Set(
                            value.map(id => id.toString())
                        ).size === value.length;
                    },
                    message: "A quiz cannot contain duplicate questions"
                }
            ]
        },

        totalQuestions: {
            type: Number,
            default: 15,
            min: 1
        },

        timePerQuestion: {
            type: Number,
            default: 30,
            min: 1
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

module.exports = mongoose.model("Quiz", quizSchema);