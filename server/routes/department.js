import express from 'express';
import * as departmentStore from '../storage/departmentStore.js';
import * as pmsDepartmentStore from '../storage/pmsDepartmentStore.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const { vesselId } = req.query;
    if (vesselId) {
      const rows = await pmsDepartmentStore.getByVesselId(parseInt(vesselId));
      return res.json(Array.isArray(rows) ? rows : []);
    }
    const rows = await departmentStore.getAll();
    return res.json(Array.isArray(rows) ? rows : []);
  } catch (error) {
    console.error('[Department] list error:', error.message);
    return res.status(200).json([]);
  }
});

router.post('/', async (req, res) => {
  try {
    const record = await departmentStore.create(req.body);
    res.status(201).json(record);
  } catch (error) {
    console.error('[Department] create error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const record = await departmentStore.update(req.params.id, req.body);
    if (!record) return res.status(404).json({ error: 'Not found' });
    res.json(record);
  } catch (error) {
    console.error('[Department] update error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const ok = await departmentStore.remove(req.params.id);
    if (!ok) return res.status(404).json({ error: 'Not found' });
    res.json({ message: 'Deleted' });
  } catch (error) {
    console.error('[Department] delete error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

export default router;
