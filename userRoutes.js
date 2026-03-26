const express = require('express');
const router = express.Router();
const getDB = require('./db');

// 1. POST /users (Create)
router.post('/', async (req, res) => {
    const { name, email } = req.body;
    
    if (!name || !email) {
        return res.status(400).json({ error: 'Name and email are required.' });
    }

    try {
        const db = await getDB();
        const result = await db.run(
            'INSERT INTO users (name, email) VALUES (?, ?)',
            [name, email]
        );
        res.status(201).json({ id: result.lastID, name, email });
    } catch (err) {
        res.status(500).json({ error: 'Failed to create user.' });
    }
});

// 2. GET /users (List with Search & Sort)
router.get('/', async (req, res) => {
    const { search, sort, order } = req.query;
    
    let query = 'SELECT * FROM users';
    const params = [];

    // Handle Search (?search=john)
    if (search) {
        query += ' WHERE name LIKE ? OR email LIKE ?';
        const searchTerm = `%${search}%`;
        params.push(searchTerm, searchTerm);
    }

    // Handle Sort (?sort=name&order=asc)
    if (sort === 'name' || sort === 'email') { 
        const sortOrder = order === 'desc' ? 'DESC' : 'ASC';
        query += ` ORDER BY ${sort} ${sortOrder}`;
    }

    try {
        const db = await getDB();
        const users = await db.all(query, params);
        res.json(users);
    } catch (err) {
        res.status(500).json({ error: 'Failed to retrieve users.' });
    }
});

// 3. GET /users/:id (Read One)
router.get('/:id', async (req, res) => {
    try {
        const db = await getDB();
        const user = await db.get('SELECT * FROM users WHERE id = ?', [req.params.id]);
        
        if (!user) {
            return res.status(404).json({ error: 'User not found.' });
        }
        res.json(user);
    } catch (err) {
        res.status(500).json({ error: 'Database error.' });
    }
});

// 4. PUT /users/:id (Update)
router.put('/:id', async (req, res) => {
    const { name, email } = req.body;
    const { id } = req.params;

    try {
        const db = await getDB();
        
        // Check if user exists
        const user = await db.get('SELECT * FROM users WHERE id = ?', [id]);
        if (!user) {
            return res.status(404).json({ error: 'User not found.' });
        }

        const updatedName = name || user.name;
        const updatedEmail = email || user.email;

        await db.run(
            'UPDATE users SET name = ?, email = ? WHERE id = ?',
            [updatedName, updatedEmail, id]
        );

        res.json({ id: parseInt(id), name: updatedName, email: updatedEmail });
    } catch (err) {
        res.status(500).json({ error: 'Failed to update user.' });
    }
});

// 5. DELETE /users/:id (Delete)
router.delete('/:id', async (req, res) => {
    try {
        const db = await getDB();
        const result = await db.run('DELETE FROM users WHERE id = ?', [req.params.id]);
        
        if (result.changes === 0) {
            return res.status(404).json({ error: 'User not found.' });
        }
        
        res.status(204).send(); // 204 No Content
    } catch (err) {
        res.status(500).json({ error: 'Failed to delete user.' });
    }
});

module.exports = router;