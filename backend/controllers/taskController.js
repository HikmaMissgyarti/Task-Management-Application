
const { db } = require("../config/db");

// CREATE TASK
const createTask = async (req, res) => {
  try {
    const {
      project_id,
      category_id,
      title,
      description,
      status,
      priority,
      due_date,
    } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({
        success: false,
        message: "Task title is required.",
      });
    }

    const taskStatus = status || "todo";
    const taskPriority = priority || "medium";

    if (!["todo", "in_progress", "completed"].includes(taskStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task status.",
      });
    }

    if (!["low", "medium", "high"].includes(taskPriority)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task priority.",
      });
    }

    if (project_id) {
      const [projects] = await db.execute(
        "SELECT id FROM projects WHERE id = ? AND user_id = ?",
        [project_id, req.user.id]
      );

      if (projects.length === 0) {
        return res.status(404).json({
          success: false,
          message: "Project not found.",
        });
      }
    }

    if (category_id) {
      const [categories] = await db.execute(
        "SELECT id FROM categories WHERE id = ? AND user_id = ?",
        [category_id, req.user.id]
      );

      if (categories.length === 0) {
        return res.status(404).json({
          success: false,
          message: "Category not found.",
        });
      }
    }

    const completedAt =
      taskStatus === "completed" ? new Date() : null;

    const [result] = await db.execute(
      `INSERT INTO tasks
      (user_id, project_id, category_id, title, description,
       status, priority, due_date, created_at, updated_at, completed_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW(), ?)`,
      [
        req.user.id,
        project_id || null,
        category_id || null,
        title.trim(),
        description || null,
        taskStatus,
        taskPriority,
        due_date || null,
        completedAt,
      ]
    );

    return res.status(201).json({
      success: true,
      message: "Task created successfully.",
      data: { id: result.insertId },
    });
  } catch (error) {
    console.error("Create task error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to create task.",
    });
  }
};

// GET ALL TASKS
const getTasks = async (req, res) => {
  try {
    const { status, priority, project_id, category_id, search } = req.query;

    let query = `
      SELECT
        t.*,
        p.name AS project_name,
        c.name AS category_name
      FROM tasks t
      LEFT JOIN projects p ON t.project_id = p.id
      LEFT JOIN categories c ON t.category_id = c.id
      WHERE t.user_id = ?
    `;

    const params = [req.user.id];

    if (status) {
      query += " AND t.status = ?";
      params.push(status);
    }

    if (priority) {
      query += " AND t.priority = ?";
      params.push(priority);
    }

    if (project_id) {
      query += " AND t.project_id = ?";
      params.push(project_id);
    }

    if (category_id) {
      query += " AND t.category_id = ?";
      params.push(category_id);
    }

    if (search) {
      query += " AND (t.title LIKE ? OR t.description LIKE ?)";
      params.push(`%${search}%`, `%${search}%`);
    }

    query += " ORDER BY t.created_at DESC";

    const [tasks] = await db.execute(query, params);

    return res.status(200).json({
      success: true,
      data: tasks,
    });
  } catch (error) {
    console.error("Get tasks error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve tasks.",
    });
  }
};

// GET TASK BY ID
const getTaskById = async (req, res) => {
  try {
    const [tasks] = await db.execute(
      `SELECT
        t.*,
        p.name AS project_name,
        c.name AS category_name
       FROM tasks t
       LEFT JOIN projects p ON t.project_id = p.id
       LEFT JOIN categories c ON t.category_id = c.id
       WHERE t.id = ? AND t.user_id = ?`,
      [req.params.id, req.user.id]
    );

    if (tasks.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Task not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: tasks[0],
    });
  } catch (error) {
    console.error("Get task error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve task.",
    });
  }
};

// UPDATE TASK
const updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      project_id,
      category_id,
      title,
      description,
      status,
      priority,
      due_date,
    } = req.body;

    const [existing] = await db.execute(
      "SELECT * FROM tasks WHERE id = ? AND user_id = ?",
      [id, req.user.id]
    );

    if (existing.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Task not found.",
      });
    }

    const current = existing[0];

    const newTitle = title !== undefined ? title.trim() : current.title;
    const newStatus = status !== undefined ? status : current.status;
    const newPriority = priority !== undefined ? priority : current.priority;
    const newProjectId =
      project_id !== undefined ? project_id : current.project_id;
    const newCategoryId =
      category_id !== undefined ? category_id : current.category_id;

    if (!newTitle) {
      return res.status(400).json({
        success: false,
        message: "Task title cannot be empty.",
      });
    }

    if (!["todo", "in_progress", "completed"].includes(newStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task status.",
      });
    }

    if (!["low", "medium", "high"].includes(newPriority)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task priority.",
      });
    }

    if (newProjectId !== null) {
      const [projects] = await db.execute(
        "SELECT id FROM projects WHERE id = ? AND user_id = ?",
        [newProjectId, req.user.id]
      );

      if (projects.length === 0) {
        return res.status(404).json({
          success: false,
          message: "Project not found.",
        });
      }
    }

    if (newCategoryId !== null) {
      const [categories] = await db.execute(
        "SELECT id FROM categories WHERE id = ? AND user_id = ?",
        [newCategoryId, req.user.id]
      );

      if (categories.length === 0) {
        return res.status(404).json({
          success: false,
          message: "Category not found.",
        });
      }
    }

    const newCompletedAt =
      newStatus === "completed"
        ? current.completed_at || new Date()
        : null;

    await db.execute(
      `UPDATE tasks SET
        project_id = ?,
        category_id = ?,
        title = ?,
        description = ?,
        status = ?,
        priority = ?,
        due_date = ?,
        updated_at = NOW(),
        completed_at = ?
       WHERE id = ? AND user_id = ?`,
      [
        newProjectId,
        newCategoryId,
        newTitle,
        description !== undefined ? description : current.description,
        newStatus,
        newPriority,
        due_date !== undefined ? due_date : current.due_date,
        newCompletedAt,
        id,
        req.user.id,
      ]
    );

    return res.status(200).json({
      success: true,
      message: "Task updated successfully.",
    });
  } catch (error) {
    console.error("Update task error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update task.",
    });
  }
};

// DELETE TASK
const deleteTask = async (req, res) => {
  try {
    const [result] = await db.execute(
      "DELETE FROM tasks WHERE id = ? AND user_id = ?",
      [req.params.id, req.user.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Task not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Task deleted successfully.",
    });
  } catch (error) {
    console.error("Delete task error:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to delete task.",
    });
  }
};

module.exports = {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
};
