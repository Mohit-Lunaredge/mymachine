import express from 'express';
import * as attendanceStore from '../storage/attendanceStore.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const rows = await attendanceStore.getAll();
    return res.json(Array.isArray(rows) ? rows : []);
  } catch (error) {
    console.error('[Attendance] list error:', error.message);
    return res.status(200).json([]);
  }
});

router.post('/', async (req, res) => {
  try {
    const record = await attendanceStore.create(req.body);
    res.status(201).json(record);
  } catch (error) {
    console.error('[Attendance] create error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const record = await attendanceStore.update(req.params.id, req.body);
    if (!record) return res.status(404).json({ error: 'Not found' });
    res.json(record);
  } catch (error) {
    console.error('[Attendance] update error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const ok = await attendanceStore.remove(req.params.id);
    if (!ok) return res.status(404).json({ error: 'Not found' });
    res.json({ message: 'Deleted' });
  } catch (error) {
    console.error('[Attendance] delete error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

export default router;
