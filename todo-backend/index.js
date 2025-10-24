require('dotenv').config();
const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');
const app = express();
const port = 5000;

app.use(cors());
app.use(express.json());

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
});

pool.on('connect', () => {
    console.log('✅ Connected to PostgreSQL database');
});

pool.on('error', (err) => {
    console.error('❌ Database connection error:', err);
});

// GET
app.get('/todos', async (req, res) => {
    try {
        console.log('📥 GET /todos - fetching todos...');
        const result = await pool.query('SELECT * FROM todos ORDER BY created_at DESC');
        console.log(`📤 Found ${result.rows.length} todos`);
        res.json(result.rows);
    } catch (err) {
        console.error('❌ GET /todos error:', err);
        res.status(500).json({ error: 'Server error' });
    }
});

// POST
app.post('/todos', async (req, res) => {
    const { title, description } = req.body;

    console.log('📥 POST /todos - adding new todo:', { title, description });

    if (!title || title.trim() === '') {
        return res.status(400).json({ error: 'Title is required' });
    }

    try {
        const result = await pool.query(
            'INSERT INTO todos (title, description) VALUES ($1, $2) RETURNING *',
            [title.trim(), description || '']
        );

        console.log('✅ New todo added:', result.rows[0]);
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error('❌ POST /todos error:', err);
        res.status(500).json({ error: 'Failed to create todo' });
    }
});

// PUT
app.put('/todos/:id', async (req, res) => {
    const { id } = req.params;
    const { is_completed } = req.body;

    console.log(`📥 PUT /todos/${id} - updating completion to:`, is_completed);

    try {
        const result = await pool.query(
            'UPDATE todos SET is_completed = $1 WHERE id = $2 RETURNING *',
            [is_completed, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Todo not found' });
        }

        console.log('✅ Todo updated:', result.rows[0]);
        res.json(result.rows[0]);
    } catch (err) {
        console.error('❌ PUT /todos error:', err);
        res.status(500).json({ error: 'Failed to update todo' });
    }
});

// PUT
app.put('/todos/:id/edit', async (req, res) => {
    const { id } = req.params;
    const { title, description } = req.body;

    console.log('📥 PUT /todos/:id/edit - editing todo:', { id, title, description });

    if (!title || title.trim() === '') {
        return res.status(400).json({ error: 'Title is required' });
    }

    try {
        const result = await pool.query(
            'UPDATE todos SET title = $1, description = $2 WHERE id = $3 RETURNING *',
            [title.trim(), description || '', id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Todo not found' });
        }

        console.log('✅ Todo edited:', result.rows[0]);
        res.json(result.rows[0]);
    } catch (err) {
        console.error('❌ PUT /todos/:id/edit error:', err);
        res.status(500).json({ error: 'Failed to edit todo' });
    }
});

// DELETE
app.delete('/todos/:id', async (req, res) => {
    const { id } = req.params;

    console.log(`📥 DELETE /todos/${id} - deleting todo`);

    try {
        const result = await pool.query('DELETE FROM todos WHERE id = $1', [id]);

        if (result.rowCount === 0) {
            return res.status(404).json({ error: 'Todo not found' });
        }

        console.log('✅ Todo deleted, ID:', id);
        res.json({ message: 'Todo deleted successfully' });
    } catch (err) {
        console.error('❌ DELETE /todos error:', err);
        res.status(500).json({ error: 'Failed to delete todo' });
    }
});

app.listen(port, () => {
    console.log(`🚀 Backend server running on http://localhost:${port}`);
});