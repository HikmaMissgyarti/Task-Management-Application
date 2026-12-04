
const mysql = require("mysql2/promise");
require("dotenv").config();

// MySQL connection pool
const db = mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,

    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,

    charset: "utf8mb4"
});

// Test database connection
async function testConnection() {
    let connection;

    try {
        connection = await db.getConnection();

        console.log("=================================");
        console.log("MYSQL DATABASE CONNECTED!");
        console.log("Database:", process.env.DB_NAME);
        console.log("=================================");

        return true;

    } catch (error) {
        console.error("DATABASE CONNECTION FAILED!");
        console.error(error.message);

        throw error;

    } finally {
        if (connection) {
            connection.release();
        }
    }
}

module.exports = {
    db,
    testConnection
};
