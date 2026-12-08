import express from 'express';
import * as hsnCodeStore from '../storage/hsnCodeStore.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const rows = await hsnCodeStore.getAll();
    return res.json(Array.isArray(rows) ? rows : []);
  } catch (error) {
    console.error('[HsnCode] list error:', error.message);
    return res.status(200).json([]);
  }
});

router.post('/', async (req, res) => {
  try {
    const record = await hsnCodeStore.create(req.body);
    res.status(201).json(record);
  } catch (error) {
    console.error('[HsnCode] create error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const record = await hsnCodeStore.update(req.params.id, req.body);
    if (!record) return res.status(404).json({ error: 'Not found' });
    res.json(record);
  } catch (error) {
    console.error('[HsnCode] update error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const ok = await hsnCodeStore.remove(req.params.id);
    if (!ok) return res.status(404).json({ error: 'Not found' });
    res.json({ message: 'Deleted' });
  } catch (error) {
    console.error('[HsnCode] delete error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

export default router;
