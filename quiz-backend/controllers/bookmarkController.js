const Bookmark = require("../models/Bookmark");
const Question = require("../models/Question");
const mongoose = require("mongoose");

// Add a bookmark
const addBookmark = async (req, res) => {
    try {
        const { questionId } = req.body;
        const userId = req.user.id;

        if (
            !questionId ||
            !mongoose.Types.ObjectId.isValid(questionId)
        ) {
            return res.status(400).json({
                message: "Valid question ID is required"
            });
        }

        const question = await Question.findOne({
            _id: questionId,
            isActive: true
        });

        if (!question) {
            return res.status(404).json({
                message: "Question not found"
            });
        }

        const bookmark = await Bookmark.create({
            user: userId,
            question: questionId
        });

        return res.status(201).json({
            message: "Question bookmarked successfully",
            bookmark
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "Question is already bookmarked"
            });
        }

        console.error("Add Bookmark Error:", error.message);

        return res.status(500).json({
            message: "Failed to bookmark question"
        });
    }
};


// Get all bookmarks
const getBookmarks = async (req, res) => {
    try {
        const bookmarks = await Bookmark.find({
            user: req.user.id
        })
            .populate({
                path: "question",
                select: "question options difficulty source sourceUrl",
                match: {
                    isActive: true
                }
            })
            .sort({ createdAt: -1 });

        // Exclude bookmarks whose questions are no longer active
        const activeBookmarks = bookmarks.filter(
            bookmark => bookmark.question !== null
        );

        return res.status(200).json({
            message: "Bookmarks retrieved successfully",
            total: activeBookmarks.length,
            bookmarks: activeBookmarks
        });

    } catch (error) {
        console.error("Get Bookmarks Error:", error.message);

        return res.status(500).json({
            message: "Failed to retrieve bookmarks"
        });
    }
};


// Remove a bookmark
const removeBookmark = async (req, res) => {
    try {
        const { questionId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(questionId)) {
            return res.status(400).json({
                message: "Invalid question ID"
            });
        }

        const bookmark = await Bookmark.findOneAndDelete({
            user: req.user.id,
            question: questionId
        });

        if (!bookmark) {
            return res.status(404).json({
                message: "Bookmark not found"
            });
        }

        return res.status(200).json({
            message: "Bookmark removed successfully"
        });

    } catch (error) {
        console.error("Remove Bookmark Error:", error.message);

        return res.status(500).json({
            message: "Failed to remove bookmark"
        });
    }
};


module.exports = {
    addBookmark,
    getBookmarks,
    removeBookmark
};