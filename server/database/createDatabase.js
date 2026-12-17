import db from './connection.js';

const createMode = process.argv.includes('--create-database');

if (createMode) {
    db.exec("DROP TABLE IF EXISTS users;");
}

// DDL
db.exec(
    `CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE,
    username TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
`);