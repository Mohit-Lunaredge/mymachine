import express from 'express';
import * as vesselStore from '../storage/vesselStore.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const rows = await vesselStore.getAll();
    return res.json(Array.isArray(rows) ? rows : []);
  } catch (error) {
    console.error('[Vessels] list error:', error.message);
    return res.status(200).json([]);
  }
});

router.get('/:id', async (req, res) => {
  try {
    const record = await vesselStore.getById(parseInt(req.params.id));
    if (!record) return res.status(404).json({ error: 'Vessel not found' });
    return res.json(record);
  } catch (error) {
    console.error('[Vessels] get error:', error.message);
    return res.status(500).json({ error: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const record = await vesselStore.create(req.body);
    if (!record) return res.status(500).json({ error: 'Failed to create vessel' });
    res.status(201).json(record);
  } catch (error) {
    console.error('[Vessels] create error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const record = await vesselStore.update(parseInt(req.params.id), req.body);
    if (!record) return res.status(404).json({ error: 'Vessel not found' });
    res.json(record);
  } catch (error) {
    console.error('[Vessels] update error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const ok = await vesselStore.remove(parseInt(req.params.id));
    if (!ok) return res.status(404).json({ error: 'Vessel not found' });
    res.json({ message: 'Vessel deleted' });
  } catch (error) {
    console.error('[Vessels] delete error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

export default router;
