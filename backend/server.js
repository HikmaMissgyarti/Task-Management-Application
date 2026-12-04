
require("dotenv").config();

const express = require("express");
const cors = require("cors");

const { db, testConnection } = require("./config/db");

// Import routes
const authRoutes = require("./routes/authRoutes");
const projectRoutes = require("./routes/projectRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const taskRoutes = require("./routes/taskRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");

const app = express();

// =====================================
// MIDDLEWARE
// =====================================

app.use(cors());

app.use(express.json());

app.use(express.urlencoded({
    extended: true
}));

app.use("/api/tasks", taskRoutes);

app.use("/api/dashboard", dashboardRoutes);

// =====================================
// BASIC ROUTES
// =====================================

app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Welcome to Nebula Task Management API!",
        version: "1.0.0"
    });
});

app.get("/api/health", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Nebula API is running!",
        status: "OK"
    });
});

app.get("/api/db-status", async (req, res) => {
    try {
        await db.query("SELECT 1");

        res.status(200).json({
            success: true,
            message: "Database connection is successful!",
            database: process.env.DB_NAME,
            status: "Connected"
        });

    } catch (error) {
        console.error("DATABASE ERROR:", error.message);

        res.status(500).json({
            success: false,
            message: "Database connection failed!"
        });
    }
});

// =====================================
// API ROUTES
// =====================================

app.use("/api/auth", authRoutes);

app.use("/api/projects", projectRoutes);

app.use("/api/categories", categoryRoutes);

// =====================================
// 404 ROUTE
// =====================================

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "API endpoint not found!"
    });
});

// =====================================
// GLOBAL ERROR HANDLER
// =====================================

app.use((err, req, res, next) => {
    console.error(err.stack);

    res.status(500).json({
        success: false,
        message: "Internal server error!"
    });
});

// =====================================
// START SERVER
// =====================================

const PORT = process.env.PORT || 5000;

async function startServer() {
    try {
        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET is missing in .env");
        }

        await testConnection();

        app.listen(PORT, () => {
            console.log("");
            console.log("=================================");
            console.log("NEBULA SERVER STARTED!");
            console.log(`Server: http://localhost:${PORT}`);
            console.log("=================================");
        });

    } catch (error) {
        console.error("");
        console.error("Unable to start Nebula server.");
        console.error(error.message);
        process.exit(1);
    }
}

startServer();
