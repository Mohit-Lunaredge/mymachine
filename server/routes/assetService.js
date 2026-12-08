import express from 'express';
import * as assetServiceStore from '../storage/assetServiceStore.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const rows = await assetServiceStore.getAll();
    return res.json(Array.isArray(rows) ? rows : []);
  } catch (error) {
    console.error('[AssetService] list error:', error.message);
    return res.status(200).json([]);
  }
});

router.post('/', async (req, res) => {
  try {
    const record = await assetServiceStore.create(req.body);
    res.status(201).json(record);
  } catch (error) {
    console.error('[AssetService] create error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const record = await assetServiceStore.update(req.params.id, req.body);
    if (!record) return res.status(404).json({ error: 'Not found' });
    res.json(record);
  } catch (error) {
    console.error('[AssetService] update error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const ok = await assetServiceStore.remove(req.params.id);
    if (!ok) return res.status(404).json({ error: 'Not found' });
    res.json({ message: 'Deleted' });
  } catch (error) {
    console.error('[AssetService] delete error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

export default router;
