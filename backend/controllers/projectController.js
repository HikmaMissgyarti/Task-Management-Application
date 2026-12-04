
const { db } = require("../config/db");

// =====================================
// CREATE PROJECT
// =====================================

const createProject = async (req, res) => {
    try {
        const { name, color } = req.body;
        const userId = req.user.id;

        if (!name || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Project name is required."
            });
        }

        const cleanName = name.trim();
        const projectColor = color || "#A78BFA";

        if (cleanName.length > 100) {
            return res.status(400).json({
                success: false,
                message: "Project name cannot exceed 100 characters."
            });
        }

        if (typeof projectColor !== "string" ||
            projectColor.length > 20) {
            return res.status(400).json({
                success: false,
                message: "Invalid project color."
            });
        }

        const [result] = await db.execute(
            `INSERT INTO projects
            (user_id, name, color, created_at, updated_at)
            VALUES (?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)`,
            [userId, cleanName, projectColor]
        );

        const [projects] = await db.execute(
            `SELECT id, user_id, name, color, created_at, updated_at
             FROM projects
             WHERE id = ? AND user_id = ?`,
            [result.insertId, userId]
        );

        return res.status(201).json({
            success: true,
            message: "Project created successfully.",
            data: projects[0]
        });

    } catch (error) {
        console.error("CREATE PROJECT ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to create project."
        });
    }
};

// =====================================
// GET ALL PROJECTS
// =====================================

const getProjects = async (req, res) => {
    try {
        const userId = req.user.id;

        const [projects] = await db.execute(
            `SELECT
                p.id,
                p.name,
                p.color,
                p.created_at,
                p.updated_at,
                COUNT(t.id) AS total_tasks,
                SUM(CASE WHEN t.status = 'completed' THEN 1 ELSE 0 END)
                    AS completed_tasks,
                SUM(CASE WHEN t.status = 'in_progress' THEN 1 ELSE 0 END)
                    AS in_progress_tasks,
                SUM(CASE WHEN t.status = 'todo' THEN 1 ELSE 0 END)
                    AS todo_tasks
             FROM projects p
             LEFT JOIN tasks t
                ON p.id = t.project_id
                AND t.user_id = p.user_id
             WHERE p.user_id = ?
             GROUP BY p.id, p.name, p.color, p.created_at, p.updated_at
             ORDER BY p.created_at DESC`,
            [userId]
        );

        return res.status(200).json({
            success: true,
            message: "Projects retrieved successfully.",
            total: projects.length,
            data: projects
        });

    } catch (error) {
        console.error("GET PROJECTS ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve projects."
        });
    }
};

// =====================================
// GET PROJECT BY ID
// =====================================

const getProjectById = async (req, res) => {
    try {
        const projectId = req.params.id;
        const userId = req.user.id;

        if (!Number.isInteger(Number(projectId)) ||
            Number(projectId) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid project ID."
            });
        }

        const [projects] = await db.execute(
            `SELECT
                p.id,
                p.name,
                p.color,
                p.created_at,
                p.updated_at,
                COUNT(t.id) AS total_tasks
             FROM projects p
             LEFT JOIN tasks t
                ON p.id = t.project_id
                AND t.user_id = p.user_id
             WHERE p.id = ? AND p.user_id = ?
             GROUP BY p.id, p.name, p.color, p.created_at, p.updated_at`,
            [projectId, userId]
        );

        if (projects.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Project not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Project retrieved successfully.",
            data: projects[0]
        });

    } catch (error) {
        console.error("GET PROJECT ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve project."
        });
    }
};

// =====================================
// UPDATE PROJECT
// =====================================

const updateProject = async (req, res) => {
    try {
        const projectId = req.params.id;
        const userId = req.user.id;
        const { name, color } = req.body;

        if (!Number.isInteger(Number(projectId)) ||
            Number(projectId) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid project ID."
            });
        }

        if (name === undefined && color === undefined) {
            return res.status(400).json({
                success: false,
                message: "Provide at least one field to update."
            });
        }

        const [existing] = await db.execute(
            `SELECT id FROM projects
             WHERE id = ? AND user_id = ?`,
            [projectId, userId]
        );

        if (existing.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Project not found."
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
                    message: "Project name must contain 1-100 characters."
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
                    message: "Invalid project color."
                });
            }

            fields.push("color = ?");
            values.push(color);
        }

        fields.push("updated_at = CURRENT_TIMESTAMP");

        values.push(projectId, userId);

        await db.execute(
            `UPDATE projects
             SET ${fields.join(", ")}
             WHERE id = ? AND user_id = ?`,
            values
        );

        const [updatedProject] = await db.execute(
            `SELECT id, user_id, name, color, created_at, updated_at
             FROM projects
             WHERE id = ? AND user_id = ?`,
            [projectId, userId]
        );

        return res.status(200).json({
            success: true,
            message: "Project updated successfully.",
            data: updatedProject[0]
        });

    } catch (error) {
        console.error("UPDATE PROJECT ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update project."
        });
    }
};

// =====================================
// DELETE PROJECT
// =====================================

const deleteProject = async (req, res) => {
    try {
        const projectId = req.params.id;
        const userId = req.user.id;

        if (!Number.isInteger(Number(projectId)) ||
            Number(projectId) <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid project ID."
            });
        }

        const [result] = await db.execute(
            `DELETE FROM projects
             WHERE id = ? AND user_id = ?`,
            [projectId, userId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Project not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Project deleted successfully."
        });

    } catch (error) {
        console.error("DELETE PROJECT ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to delete project."
        });
    }
};

// =====================================
// EXPORT
// =====================================

module.exports = {
    createProject,
    getProjects,
    getProjectById,
    updateProject,
    deleteProject
};
