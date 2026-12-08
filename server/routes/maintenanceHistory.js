import express from 'express';
import * as maintenanceHistoryStore from '../storage/maintenanceHistoryStore.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const vesselId = req.query.vesselId ? parseInt(req.query.vesselId) : undefined;
    const rows = await maintenanceHistoryStore.getAll(vesselId);
    return res.json(Array.isArray(rows) ? rows : []);
  } catch (error) {
    console.error('[MaintenanceHistory] list error:', error.message);
    return res.status(200).json([]);
  }
});

router.post('/', async (req, res) => {
  try {
    const record = await maintenanceHistoryStore.create(req.body);
    if (!record) return res.status(500).json({ error: 'Failed to create maintenance record' });
    res.status(201).json(record);
  } catch (error) {
    console.error('[MaintenanceHistory] create error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

export default router;
