import express from 'express';
import * as store from '../storage/dailyEquipmentLogStore.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const rows = await store.getAll();
    res.json(Array.isArray(rows) ? rows : []);
  } catch (error) {
    console.error('[DailyEquipmentLog] list error:', error.message);
    res.status(200).json([]);
  }
});

router.post('/', async (req, res) => {
  try {
    const record = await store.create(req.body);
    res.status(201).json(record);
  } catch (error) {
    console.error('[DailyEquipmentLog] create error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const record = await store.update(req.params.id, req.body);
    if (!record) return res.status(404).json({ error: 'Not found' });
    res.json(record);
  } catch (error) {
    console.error('[DailyEquipmentLog] update error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const ok = await store.remove(req.params.id);
    if (!ok) return res.status(404).json({ error: 'Not found' });
    res.json({ message: 'Deleted' });
  } catch (error) {
    console.error('[DailyEquipmentLog] delete error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

export default router;
