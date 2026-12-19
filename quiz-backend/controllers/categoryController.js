const Category = require("../models/Category");

// Create Category
const createCategory = async (req, res) => {
    try {
        const { name, description = "" } = req.body;

        if (
            typeof name !== "string" ||
            !name.trim()
        ) {
            return res.status(400).json({
                message: "Valid category name is required"
            });
        }

        if (name.trim().length > 100) {
            return res.status(400).json({
                message: "Category name cannot exceed 100 characters"
            });
        }

        if (
            typeof description !== "string" ||
            description.length > 500
        ) {
            return res.status(400).json({
                message: "Description must be a string of at most 500 characters"
            });
        }

        const normalizedName = name.trim();

        const existingCategory = await Category.findOne({
            name: {
                $regex: `^${normalizedName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
                $options: "i"
            }
        });

        if (existingCategory) {
            return res.status(409).json({
                message: "Category already exists"
            });
        }

        const category = await Category.create({
            name: normalizedName,
            description: description.trim()
        });

        return res.status(201).json({
            message: "Category created successfully",
            category
        });

    } catch (error) {
        console.error("Create Category Error:", error.message);

        if (error.code === 11000) {
            return res.status(409).json({
                message: "Category already exists"
            });
        }

        return res.status(500).json({
            message: "Failed to create category"
        });
    }
};


// Get All Active Categories
const getCategories = async (req, res) => {
    try {
        const categories = await Category.find({
            isActive: true
        })
            .select("name description isActive")
            .sort({ name: 1 });

        return res.status(200).json({
            message: "Categories retrieved successfully",
            total: categories.length,
            categories
        });

    } catch (error) {
        console.error("Get Categories Error:", error.message);

        return res.status(500).json({
            message: "Failed to retrieve categories"
        });
    }
};


module.exports = {
    createCategory,
    getCategories
};