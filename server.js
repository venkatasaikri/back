const express = require('express');
const userRoutes = require('./userRoutes');
const getDB = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware to parse incoming JSON data
app.use(express.json());

// Mount the user routes at the /users path
app.use('/users', userRoutes);

// Initialize the DB, then start the server
getDB()
    .then(() => {
        app.listen(PORT, () => {
            console.log(`Server is running on http://localhost:${PORT}`);
        });
    })
    .catch((err) => {
        console.error('Failed to start server due to database error:', err);
    });