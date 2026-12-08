import express from 'express';
import { getConnection } from '../config/db.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const conn = await getConnection();
    const [rows] = await conn.query('SELECT id, code, name FROM vessel_type ORDER BY name ASC');
    conn.end();
    return res.json(rows.map((r) => ({ id: r.id, code: r.code, name: r.name })));
  } catch (error) {
    console.error('[VesselTypes] list error:', error.message);
    return res.status(200).json([]);
  }
});

export default router;
