import express from 'express';
import * as sparePartStore from '../storage/sparePartStore.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const { lowStock } = req.query;
    const rows = await sparePartStore.getAll(lowStock);
    return res.json(Array.isArray(rows) ? rows : []);
  } catch (error) {
    console.error('[Spares] list error:', error.message);
    return res.status(200).json([]);
  }
});

router.post('/', async (req, res) => {
  try {
    const record = await sparePartStore.create(req.body);
    if (!record) return res.status(500).json({ error: 'Failed to create spare part' });
    res.status(201).json(record);
  } catch (error) {
    console.error('[Spares] create error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

export default router;
