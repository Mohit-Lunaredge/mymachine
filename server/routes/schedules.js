import express from 'express';
import * as scheduleStore from '../storage/scheduleStore.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const { overdue, upcoming } = req.query;
    const rows = await scheduleStore.getAll(overdue, upcoming);
    return res.json(Array.isArray(rows) ? rows : []);
  } catch (error) {
    console.error('[Schedules] list error:', error.message);
    return res.status(200).json([]);
  }
});

router.post('/', async (req, res) => {
  try {
    const record = await scheduleStore.create(req.body);
    if (!record) return res.status(500).json({ error: 'Failed to create schedule' });
    res.status(201).json(record);
  } catch (error) {
    console.error('[Schedules] create error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

export default router;
