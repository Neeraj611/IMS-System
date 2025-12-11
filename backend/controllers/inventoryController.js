import db from '../models/db.js';

export const getAllProducts = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM products ORDER BY id DESC');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

export const addProduct = async (req, res) => {
  try {
    const { name, sku, category, quantity, price, min_stock, description } = req.body;
    await db.query(
      'INSERT INTO products (name, sku, category, quantity, price, min_stock, description) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [name, sku, category, quantity || 0, price || 0, min_stock || 0, description || null]
    );
    res.json({ message: 'Product added' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    await db.query('DELETE FROM products WHERE id = ?', [id]);
    res.json({ message: 'Product deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};
