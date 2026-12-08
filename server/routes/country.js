import express from 'express';
import * as countryStore from '../storage/countryStore.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const rows = await countryStore.getAll();
    res.json(rows);
  } catch (error) {
    console.error('[Country] list error:', error.message);
    res.json([]);
  }
});

router.post('/', async (req, res) => {
  try {
    const record = await countryStore.create(req.body);
    res.status(201).json(record);
  } catch (error) {
    console.error('[Country] create error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const record = await countryStore.update(req.params.id, req.body);
    if (!record) return res.status(404).json({ error: 'Not found' });
    res.json(record);
  } catch (error) {
    console.error('[Country] update error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const ok = await countryStore.remove(req.params.id);
    if (!ok) return res.status(404).json({ error: 'Not found' });
    res.json({ message: 'Deleted' });
  } catch (error) {
    console.error('[Country] delete error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

export default router;
