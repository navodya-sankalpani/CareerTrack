const mysql = require("mysql2");

const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: process.env.DB_PASSWORD,
    database: "careertrack_db",
    allowPublicKeyRetrieval: true
});

module.exports = db;