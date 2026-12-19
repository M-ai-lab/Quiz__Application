const mongoose = require("mongoose");

const questionSourceSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        url: {
            type: String,
            required: true
        },

        apiEndpoint: {
            type: String,
            default: ""
        },

        category: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Category",
            default: null
        },

        isActive: {
            type: Boolean,
            default: true
        },

        lastFetchedAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("QuestionSource", questionSourceSchema);