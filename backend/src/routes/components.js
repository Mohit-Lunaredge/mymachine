import express from 'express';
import { Component, Vessel, Department, ComponentMaintenanceJob, MaintenanceJob } from '../models/index.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();
router.use(authenticate);

router.get('/', async (req, res) => {
  try {
    const { vesselId, departmentId, parentId } = req.query;
    const where = { deletedAt: null };
    if (vesselId) where.vesselId = parseInt(vesselId);
    if (departmentId) where.departmentId = parseInt(departmentId);
    if (parentId !== undefined) where.parentId = parentId === 'null' || parentId === '' ? null : parseInt(parentId);
    const components = await Component.findAll({
      where,
      include: [
        { model: Vessel, as: 'vessel', attributes: ['id', 'name'] },
        { model: Department, as: 'department', attributes: ['id', 'name'] },
        { model: Component, as: 'parent', attributes: ['id', 'name'] },
      ],
      order: [['name', 'ASC']],
    });
    const result = [];
    for (const c of components) {
      const plain = c.toJSON();
      plain._count = { children: await Component.count({ where: { parentId: c.id } }) };
      result.push(plain);
    }
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/tree', async (req, res) => {
  try {
    const { vesselId } = req.query;
    if (!vesselId) return res.status(400).json({ error: 'vesselId required' });
    const buildTree = async (parentId) => {
      const where = { deletedAt: null, vesselId: parseInt(vesselId), parentId };
      const items = await Component.findAll({ where, order: [['name', 'ASC']] });
      return Promise.all(
        items.map(async (item) => {
          const plain = item.toJSON();
          plain._count = { children: await Component.count({ where: { parentId: item.id } }) };
          plain.children = await buildTree(item.id);
          return plain;
        })
      );
    };
    const tree = await buildTree(null);
    res.json(tree);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const comp = await Component.findOne({
      where: { id: parseInt(req.params.id), deletedAt: null },
      include: [
        { model: Vessel, as: 'vessel' },
        { model: Department, as: 'department' },
        { model: Component, as: 'parent' },
        { model: Component, as: 'children' },
        { model: ComponentMaintenanceJob, as: 'maintenanceJobs', include: [{ model: MaintenanceJob, as: 'maintenanceJob' }] },
      ],
    });
    if (!comp) return res.status(404).json({ error: 'Component not found.' });
    res.json(comp);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', authorize('ADMIN', 'MANAGER', 'SUPERVISOR'), async (req, res) => {
  try {
    const comp = await Component.create(req.body);
    const full = await Component.findByPk(comp.id, {
      include: [
        { model: Vessel, as: 'vessel', attributes: ['id', 'name'] },
        { model: Department, as: 'department', attributes: ['id', 'name'] },
      ],
    });
    res.status(201).json(full);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', authorize('ADMIN', 'MANAGER', 'SUPERVISOR'), async (req, res) => {
  try {
    await Component.update(req.body, { where: { id: parseInt(req.params.id) } });
    const comp = await Component.findByPk(parseInt(req.params.id));
    res.json(comp);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', authorize('ADMIN', 'MANAGER'), async (req, res) => {
  try {
    await Component.update({ deletedAt: new Date(), status: 'Inactive' }, { where: { id: parseInt(req.params.id) } });
    res.json({ message: 'Component soft-deleted.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
