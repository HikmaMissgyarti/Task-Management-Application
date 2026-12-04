const { db } = require("../config/db");

const getDashboard = async (req, res) => {
  try {
    const [rows] = await db.execute(
      `SELECT
        COUNT(*) AS total_tasks,
        SUM(CASE WHEN status = 'todo' THEN 1 ELSE 0 END) AS todo_tasks,
        SUM(CASE WHEN status = 'in_progress' THEN 1 ELSE 0 END) AS in_progress_tasks,
        SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) AS completed_tasks,
        SUM(CASE WHEN priority = 'low' THEN 1 ELSE 0 END) AS \`low_count\`,
        SUM(CASE WHEN priority = 'medium' THEN 1 ELSE 0 END) AS \`medium_count\`,
        SUM(CASE WHEN priority = 'high' THEN 1 ELSE 0 END) AS \`high_count\`
      FROM tasks
      WHERE user_id = ?`,
      [req.user.id]
    );

    const stats = rows[0];

    return res.status(200).json({
      success: true,
      data: {
        total_tasks: Number(stats.total_tasks),
        todo_tasks: Number(stats.todo_tasks),
        in_progress_tasks: Number(stats.in_progress_tasks),
        completed_tasks: Number(stats.completed_tasks),
        priority: {
          low: Number(stats.low_count),
          medium: Number(stats.medium_count),
          high: Number(stats.high_count),
        },
      },
    });
  } catch (error) {
    console.error("Dashboard error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve dashboard data.",
    });
  }
};

module.exports = { getDashboard };
