import express from 'express';
import { getConnection } from '../config/db.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const conn = await getConnection();
    const [rows] = await conn.query('SELECT * FROM customer ORDER BY id');
    conn.end();
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const conn = await getConnection();
    const [rows] = await conn.query('SELECT * FROM customer WHERE id = ?', [req.params.id]);
    conn.end();
    if (rows.length === 0) return res.status(404).json({ error: 'Not found' });
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { code, name, contact, phone, email, gstin, city, status = 'Active' } = req.body;
    const conn = await getConnection();
    const [result] = await conn.query(
      'INSERT INTO customer (code, name, contact, phone, email, gstin, city, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [code, name, contact, phone, email, gstin, city, status]
    );
    conn.end();
    res.status(201).json({ id: result.insertId, code, name, contact, phone, email, gstin, city, status });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { code, name, contact, phone, email, gstin, city, status } = req.body;
    const conn = await getConnection();
    await conn.query(
      'UPDATE customer SET code = ?, name = ?, contact = ?, phone = ?, email = ?, gstin = ?, city = ?, status = ? WHERE id = ?',
      [code, name, contact, phone, email, gstin, city, status, req.params.id]
    );
    conn.end();
    res.json({ id: req.params.id, ...req.body });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const conn = await getConnection();
    const [result] = await conn.query('DELETE FROM customer WHERE id = ?', [req.params.id]);
    conn.end();
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Not found' });
    res.json({ message: 'Deleted' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
