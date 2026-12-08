import express from 'express';
import * as stateStore from '../storage/stateStore.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const rows = await stateStore.getAll();
    res.json(rows);
  } catch (error) {
    console.error('[State] list error:', error.message);
    res.json([]);
  }
});

router.post('/', async (req, res) => {
  try {
    const record = await stateStore.create(req.body);
    res.status(201).json(record);
  } catch (error) {
    console.error('[State] create error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const record = await stateStore.update(req.params.id, req.body);
    if (!record) return res.status(404).json({ error: 'Not found' });
    res.json(record);
  } catch (error) {
    console.error('[State] update error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const ok = await stateStore.remove(req.params.id);
    if (!ok) return res.status(404).json({ error: 'Not found' });
    res.json({ message: 'Deleted' });
  } catch (error) {
    console.error('[State] delete error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

export default router;
