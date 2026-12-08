import express from 'express';
import * as maintenanceJobStore from '../storage/maintenanceJobStore.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const rows = await maintenanceJobStore.getAll();
    return res.json(Array.isArray(rows) ? rows : []);
  } catch (error) {
    console.error('[Jobs] list error:', error.message);
    return res.status(200).json([]);
  }
});

router.post('/', async (req, res) => {
  try {
    const record = await maintenanceJobStore.create(req.body);
    if (!record) return res.status(500).json({ error: 'Failed to create job' });
    res.status(201).json(record);
  } catch (error) {
    console.error('[Jobs] create error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

export default router;
