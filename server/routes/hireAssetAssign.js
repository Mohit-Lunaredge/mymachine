import express from 'express';
import * as hireAssetAssignStore from '../storage/hireAssetAssignStore.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const rows = await hireAssetAssignStore.getAll();
    return res.json(Array.isArray(rows) ? rows : []);
  } catch (error) {
    console.error('[HireAssetAssign] list error:', error.message);
    return res.status(200).json([]);
  }
});

router.post('/', async (req, res) => {
  try {
    const record = await hireAssetAssignStore.create(req.body);
    res.status(201).json(record);
  } catch (error) {
    console.error('[HireAssetAssign] create error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const record = await hireAssetAssignStore.update(req.params.id, req.body);
    if (!record) return res.status(404).json({ error: 'Not found' });
    res.json(record);
  } catch (error) {
    console.error('[HireAssetAssign] update error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const ok = await hireAssetAssignStore.remove(req.params.id);
    if (!ok) return res.status(404).json({ error: 'Not found' });
    res.json({ message: 'Deleted' });
  } catch (error) {
    console.error('[HireAssetAssign] delete error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

export default router;
