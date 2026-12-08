import express from 'express';
import * as workOrderStore from '../storage/workOrderStore.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const rows = await workOrderStore.getAll();
    return res.json(Array.isArray(rows) ? rows : []);
  } catch (error) {
    console.error('[WorkOrders] list error:', error.message);
    return res.status(200).json([]);
  }
});

router.post('/', async (req, res) => {
  try {
    const record = await workOrderStore.create(req.body);
    if (!record) return res.status(500).json({ error: 'Failed to create work order' });
    res.status(201).json(record);
  } catch (error) {
    console.error('[WorkOrders] create error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

export default router;
