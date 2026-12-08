import express from 'express';
import * as companyStore from '../storage/companyStore.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const rows = await companyStore.getAll();
    return res.json(Array.isArray(rows) ? rows : []);
  } catch (error) {
    console.error('[Company] list error:', error.message);
    return res.status(200).json([]);
  }
});

router.get('/:id', async (req, res) => {
  try {
    const rows = await companyStore.getAll();
    const row = rows.find((r) => r.id === parseInt(req.params.id, 10));
    if (!row) return res.status(404).json({ error: 'Not found' });
    res.json(row);
  } catch (error) {
    console.error('[Company] get error:', error.message);
    res.status(404).json({ error: 'Not found' });
  }
});

router.post('/', async (req, res) => {
  try {
    const record = await companyStore.create(req.body);
    res.status(201).json(record);
  } catch (error) {
    console.error('[Company] create error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const record = await companyStore.update(req.params.id, req.body);
    if (!record) return res.status(404).json({ error: 'Not found' });
    res.json(record);
  } catch (error) {
    console.error('[Company] update error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const ok = await companyStore.remove(req.params.id);
    if (!ok) return res.status(404).json({ error: 'Not found' });
    res.json({ message: 'Deleted' });
  } catch (error) {
    console.error('[Company] delete error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

export default router;
