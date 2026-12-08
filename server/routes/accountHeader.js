import express from 'express';
import * as accountHeaderStore from '../storage/accountHeaderStore.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const rows = await accountHeaderStore.getAll();
    return res.json(Array.isArray(rows) ? rows : []);
  } catch (error) {
    console.error('[AccountHeader] list error:', error.message);
    return res.status(200).json([]);
  }
});

router.post('/', async (req, res) => {
  try {
    const record = await accountHeaderStore.create(req.body);
    res.status(201).json(record);
  } catch (error) {
    console.error('[AccountHeader] create error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const record = await accountHeaderStore.update(req.params.id, req.body);
    if (!record) return res.status(404).json({ error: 'Not found' });
    res.json(record);
  } catch (error) {
    console.error('[AccountHeader] update error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const ok = await accountHeaderStore.remove(req.params.id);
    if (!ok) return res.status(404).json({ error: 'Not found' });
    res.json({ message: 'Deleted' });
  } catch (error) {
    console.error('[AccountHeader] delete error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

export default router;
