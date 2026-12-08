import express from 'express';
import bcrypt from 'bcryptjs';
import { getConnection } from '../config/db.js';
import * as userStore from '../storage/userStore.js';

const router = express.Router();

router.get('/roles', async (req, res) => {
  try {
    const rows = await userStore.getRoles();
    return res.json(Array.isArray(rows) ? rows : []);
  } catch (error) {
    console.error('[Users] roles error:', error.message);
    return res.status(200).json([]);
  }
});

router.get('/list', async (req, res) => {
  try {
    const conn = await getConnection();
    const [rows] = await conn.query(
      'SELECT id, name, email FROM pms_user WHERE is_active = 1 ORDER BY name'
    );
    conn.end();
    return res.json(Array.isArray(rows) ? rows : []);
  } catch (error) {
    console.error('[Users] list error:', error.message);
    return res.status(200).json([]);
  }
});

router.get('/', async (req, res) => {
  try {
    const rows = await userStore.getAll();
    return res.json(Array.isArray(rows) ? rows : []);
  } catch (error) {
    console.error('[Users] getAll error:', error.message);
    return res.status(200).json([]);
  }
});

router.post('/', async (req, res) => {
  try {
    const { email, password, name, roleId } = req.body;
    if (!email || !password || !name || !roleId) {
      return res.status(400).json({ error: 'Email, password, name, and role are required.' });
    }
    const conn = await getConnection();
    const [[existing]] = await conn.query('SELECT id FROM pms_user WHERE email = ?', [email]);
    if (existing) {
      conn.end();
      return res.status(400).json({ error: 'Email already exists.' });
    }
    const [[role]] = await conn.query('SELECT id, code FROM role WHERE id = ?', [roleId]);
    if (!role) {
      conn.end();
      return res.status(400).json({ error: 'Invalid role.' });
    }
    const hash = await bcrypt.hash(password, 10);
    await conn.query(
      'INSERT INTO pms_user (email, password_hash, name, role_id) VALUES (?, ?, ?, ?)',
      [email, hash, name, role.id]
    );
    conn.end();
    const users = await userStore.getAll();
    const created = users.find((u) => u.email === email);
    return res.status(201).json(created || { email, name, role: { name: role.code } });
  } catch (error) {
    console.error('[Users] create error:', error.message);
    return res.status(500).json({ error: error.message });
  }
});

export default router;
