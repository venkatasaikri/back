const sqlite3 = require('sqlite3');
const { open } = require('sqlite');

let dbInstance = null;

async function getDB() {
    // Return the existing connection if it's already open
    if (dbInstance) {
        return dbInstance;
    }

    // Otherwise, open a new connection
    dbInstance = await open({
        filename: './users.db',
        driver: sqlite3.Database
    });

    // Create the users table if it doesn't exist yet
    await dbInstance.exec(`
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT NOT NULL
        )
    `);

    console.log('Database connected and initialized.');
    return dbInstance;
}

module.exports = getDB;