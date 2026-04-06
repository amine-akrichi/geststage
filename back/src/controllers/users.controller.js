const { v4: uuidv4 } = require('uuid');
const { pool } = require('../db/pool');
const { hashPassword } = require('../utils/password');

const listUsers = async (req, res, next) => {
    try {
        const [rows] = await pool.execute(
            'SELECT id, email, nom, prenom, role, created_at FROM users ORDER BY created_at DESC'
        );
        return res.json(rows);
    } catch (err) {
        return next(err);
    }
};

const getUser = async (req, res, next) => {
    try {
        const [rows] = await pool.execute(
            'SELECT id, email, nom, prenom, role, created_at FROM users WHERE id = ?',
            [req.params.id]
        );
        if (rows.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }
        return res.json(rows[0]);
    } catch (err) {
        return next(err);
    }
};

const createUser = async (req, res, next) => {
    try {
        const { email, password, nom, prenom, role } = req.body;

        // Check duplicate email
        const [existing] = await pool.execute('SELECT id FROM users WHERE email = ?', [email]);
        if (existing.length > 0) {
            return res.status(409).json({ message: 'Email already in use' });
        }

        const id = uuidv4();
        const passwordHash = await hashPassword(password);

        await pool.execute(
            'INSERT INTO users (id, email, password_hash, nom, prenom, role) VALUES (?, ?, ?, ?, ?, ?)',
            [id, email, passwordHash, nom, prenom, role || 'user']
        );

        return res.status(201).json({ id, email, nom, prenom, role: role || 'user' });
    } catch (err) {
        return next(err);
    }
};

const updateUser = async (req, res, next) => {
    try {
        const { email, nom, prenom, role } = req.body;

        // Check if another user already uses that email
        const [existing] = await pool.execute(
            'SELECT id FROM users WHERE email = ? AND id != ?',
            [email, req.params.id]
        );
        if (existing.length > 0) {
            return res.status(409).json({ message: 'Email already in use by another user' });
        }

        const [result] = await pool.execute(
            'UPDATE users SET email = ?, nom = ?, prenom = ?, role = ? WHERE id = ?',
            [email, nom, prenom, role, req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'User not found' });
        }

        return res.json({ id: req.params.id, email, nom, prenom, role });
    } catch (err) {
        return next(err);
    }
};

const deleteUser = async (req, res, next) => {
    try {
        // Prevent self-deletion
        if (req.user?.sub === req.params.id) {
            return res.status(400).json({ message: 'Cannot delete your own account' });
        }

        const [result] = await pool.execute('DELETE FROM users WHERE id = ?', [req.params.id]);
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'User not found' });
        }

        return res.status(204).send();
    } catch (err) {
        return next(err);
    }
};

module.exports = {
    listUsers,
    getUser,
    createUser,
    updateUser,
    deleteUser
};
