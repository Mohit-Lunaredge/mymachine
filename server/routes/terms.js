import express from 'express';
import * as termsStore from '../storage/termsStore.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const rows = await termsStore.getAll();
    return res.json(Array.isArray(rows) ? rows : []);
  } catch (error) {
    console.error('[Terms] list error:', error.message);
    return res.status(200).json([]);
  }
});

router.post('/', async (req, res) => {
  try {
    const record = await termsStore.create(req.body);
    res.status(201).json(record);
  } catch (error) {
    console.error('[Terms] create error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const record = await termsStore.update(req.params.id, req.body);
    if (!record) return res.status(404).json({ error: 'Not found' });
    res.json(record);
  } catch (error) {
    console.error('[Terms] update error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const ok = await termsStore.remove(req.params.id);
    if (!ok) return res.status(404).json({ error: 'Not found' });
    res.json({ message: 'Deleted' });
  } catch (error) {
    console.error('[Terms] delete error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

export default router;
