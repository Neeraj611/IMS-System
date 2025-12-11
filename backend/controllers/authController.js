import db from '../models/db.js';
import bcrypt from 'bcrypt';

export const login = async (req, res) => {
  try {
    const { username, password } = req.body;
    const [rows] = await db.query('SELECT id, username, password, role FROM users WHERE username = ?', [username]);
    if (!rows.length) return res.status(404).json({ error: 'User not found' });

    const user = rows[0];
    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ error: 'Invalid credentials' });

    // Return basic user info (no token). You may add JWT later.
    res.json({ id: user.id, username: user.username, role: user.role });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

export const register = async (req, res) => {
  try {
    const { username, password, role } = req.body;
    const hashed = await bcrypt.hash(password, 10);
    await db.query('INSERT INTO users (username, password, role) VALUES (?, ?, ?)', [username, hashed, role || 'employee']);
    res.json({ message: 'User registered' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};
