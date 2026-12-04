
const { db } = require("../config/db");

// =====================================
// CREATE CATEGORY
// =====================================

const createCategory = async (req, res) => {
    try {
        const { name, color } = req.body;
        const userId = req.user.id;

        if (!name || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Category name is required."
            });
        }

        const cleanName = name.trim();
        const categoryColor = color || "#A78BFA";

        if (cleanName.length > 100) {
            return res.status(400).json({
                success: false,
                message: "Category name cannot exceed 100 characters."
            });
        }

        if (typeof categoryColor !== "string" ||
            categoryColor.length > 20) {
            return res.status(400).json({
                success: false,
                message: "Invalid category color."
            });
        }

        const [result] = await db.execute(
            `INSERT INTO categories
            (user_id, name, color, created_at, updated_at)
            VALUES (?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`,
            [userId, cleanName, categoryColor]
        );

        const [categories] = await db.execute(
            `SELECT id, user_id, name, color, created_at, updated_at
             FROM categories
             WHERE id = ? AND user_id = ?`,
            [result.insertId, userId]
        );

        return res.status(201).json({
            success: true,
            message: "Category created successfully.",
            data: categories[0]
        });

    } catch (error) {
        console.error("CREATE CATEGORY ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to create category."
        });
    }
};

// =====================================
// GET ALL CATEGORIES
// =====================================

const getCategories = async (req, res) => {
    try {
        const userId = req.user.id;

        const [categories] = await db.execute(
            `SELECT
                c.id,
                c.name,
                c.color,
                c.created_at,
                c.updated_at,
                COUNT(t.id) AS total_tasks
             FROM categories c
             LEFT JOIN tasks t
                ON c.id = t.category_id
                AND t.user_id = c.user_id
             WHERE c.user_id = ?
             GROUP BY c.id, c.name, c.color, c.created_at, c.updated_at
             ORDER BY c.created_at DESC`,
            [userId]
        );

        return res.status(200).json({
            success: true,
            message: "Categories retrieved successfully.",
            total: categories.length,
            data: categories
        });

    } catch (error) {
        console.error("GET CATEGORIES ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve categories."
        });
    }
};

// =====================================
// GET CATEGORY BY ID
// =====================================

const getCategoryById = async (req, res) => {
    try {
        const categoryId = req.params.id;
        const userId = req.user.id;

        if (!Number.isInteger(Number(categoryId)) ||
            Number(categoryId) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid category ID."
            });
        }

        const [categories] = await db.execute(
            `SELECT
                c.id,
                c.name,
                c.color,
                c.created_at,
                c.updated_at,
                COUNT(t.id) AS total_tasks
             FROM categories c
             LEFT JOIN tasks t
                ON c.id = t.category_id
                AND t.user_id = c.user_id
             WHERE c.id = ? AND c.user_id = ?
             GROUP BY c.id, c.name, c.color, c.created_at, c.updated_at`,
            [categoryId, userId]
        );

        if (categories.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Category not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Category retrieved successfully.",
            data: categories[0]
        });

    } catch (error) {
        console.error("GET CATEGORY ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve category."
        });
    }
};

// =====================================
// UPDATE CATEGORY
// =====================================

const updateCategory = async (req, res) => {
    try {
        const categoryId = req.params.id;
        const userId = req.user.id;
        const { name, color } = req.body;

        if (!Number.isInteger(Number(categoryId)) ||
            Number(categoryId) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid category ID."
            });
        }

        if (name === undefined && color === undefined) {
            return res.status(400).json({
                success: false,
                message: "Provide at least one field to update."
            });
        }

        const [existing] = await db.execute(
            `SELECT id FROM categories
             WHERE id = ? AND user_id = ?`,
            [categoryId, userId]
        );

        if (existing.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Category not found."
            });
        }

        const fields = [];
        const values = [];

        if (name !== undefined) {
            if (typeof name !== "string" ||
                !name.trim() ||
                name.trim().length > 100) {
                return res.status(400).json({
                    success: false,
                    message: "Category name must contain 1-100 characters."
                });
            }

            fields.push("name = ?");
            values.push(name.trim());
        }

        if (color !== undefined) {
            if (typeof color !== "string" ||
                color.length > 20) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid category color."
                });
            }

            fields.push("color = ?");
            values.push(color);
        }

        fields.push("updated_at = CURRENT_TIMESTAMP");

        values.push(categoryId, userId);

        await db.execute(
            `UPDATE categories
             SET ${fields.join(", ")}
             WHERE id = ? AND user_id = ?`,
            values
        );

        const [updatedCategory] = await db.execute(
            `SELECT id, user_id, name, color, created_at, updated_at
             FROM categories
             WHERE id = ? AND user_id = ?`,
            [categoryId, userId]
        );

        return res.status(200).json({
            success: true,
            message: "Category updated successfully.",
            data: updatedCategory[0]
        });

    } catch (error) {
        console.error("UPDATE CATEGORY ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update category."
        });
    }
};

// =====================================
// DELETE CATEGORY
// =====================================

const deleteCategory = async (req, res) => {
    try {
        const categoryId = req.params.id;
        const userId = req.user.id;

        if (!Number.isInteger(Number(categoryId)) ||
            Number(categoryId) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid category ID."
            });
        }

        const [result] = await db.execute(
            `DELETE FROM categories
             WHERE id = ? AND user_id = ?`,
            [categoryId, userId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Category not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Category deleted successfully."
        });

    } catch (error) {
        console.error("DELETE CATEGORY ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to delete category."
        });
    }
};

// =====================================
// EXPORT
// =====================================

module.exports = {
    createCategory,
    getCategories,
    getCategoryById,
    updateCategory,
    deleteCategory
};
