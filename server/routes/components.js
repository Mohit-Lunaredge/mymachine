import express from 'express';
import * as componentStore from '../storage/componentStore.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const { vesselId, departmentId, parentId } = req.query;
    const vesselIdNum = vesselId ? parseInt(vesselId) : undefined;
    const departmentIdNum = departmentId !== undefined ? (departmentId === '' || departmentId === 'null' ? null : parseInt(departmentId)) : undefined;
    const parentIdNum = parentId !== undefined ? (parentId === '' || parentId === 'null' ? null : parseInt(parentId)) : undefined;
    const rows = await componentStore.getAll(vesselIdNum, departmentIdNum, parentIdNum);
    return res.json(Array.isArray(rows) ? rows : []);
  } catch (error) {
    console.error('[Components] list error:', error.message);
    return res.status(200).json([]);
  }
});

router.get('/tree', async (req, res) => {
  try {
    const { vesselId } = req.query;
    if (!vesselId) return res.status(400).json({ error: 'vesselId required' });
    const tree = await componentStore.getTree(parseInt(vesselId));
    return res.json(tree);
  } catch (error) {
    console.error('[Components] tree error:', error.message);
    return res.status(200).json([]);
  }
});

router.post('/', async (req, res) => {
  try {
    const record = await componentStore.create(req.body);
    if (!record) return res.status(500).json({ error: 'Failed to create component' });
    res.status(201).json(record);
  } catch (error) {
    console.error('[Components] create error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

export default router;
