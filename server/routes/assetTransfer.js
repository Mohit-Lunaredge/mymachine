import express from 'express';
import * as assetTransferStore from '../storage/assetTransferStore.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const rows = await assetTransferStore.getAll();
    return res.json(Array.isArray(rows) ? rows : []);
  } catch (error) {
    console.error('[AssetTransfer] list error:', error.message);
    return res.status(200).json([]);
  }
});

router.post('/', async (req, res) => {
  try {
    const record = await assetTransferStore.create(req.body);
    res.status(201).json(record);
  } catch (error) {
    console.error('[AssetTransfer] create error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const record = await assetTransferStore.update(req.params.id, req.body);
    if (!record) return res.status(404).json({ error: 'Not found' });
    res.json(record);
  } catch (error) {
    console.error('[AssetTransfer] update error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const ok = await assetTransferStore.remove(req.params.id);
    if (!ok) return res.status(404).json({ error: 'Not found' });
    res.json({ message: 'Deleted' });
  } catch (error) {
    console.error('[AssetTransfer] delete error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

export default router;
