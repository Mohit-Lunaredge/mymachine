import express from 'express';
import { Department, Vessel, Component } from '../models/index.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();
router.use(authenticate);

router.get('/', async (req, res) => {
  try {
    const { vesselId } = req.query;
    const where = { deletedAt: null };
    if (vesselId) where.vesselId = parseInt(vesselId);
    const departments = await Department.findAll({
      where,
      include: [{ model: Vessel, as: 'vessel', attributes: ['id', 'name'] }],
      order: [['name', 'ASC']],
    });
    const result = [];
    for (const d of departments) {
      const plain = d.toJSON();
      plain._count = { components: await Component.count({ where: { departmentId: d.id } }) };
      result.push(plain);
    }
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const dept = await Department.findOne({
      where: { id: parseInt(req.params.id), deletedAt: null },
      include: [{ model: Vessel, as: 'vessel' }, { model: Component, as: 'components' }],
    });
    if (!dept) return res.status(404).json({ error: 'Department not found.' });
    res.json(dept);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', authorize('ADMIN', 'MANAGER'), async (req, res) => {
  try {
    const dept = await Department.create(req.body);
    const full = await Department.findByPk(dept.id, {
      include: [{ model: Vessel, as: 'vessel', attributes: ['id', 'name'] }],
    });
    res.status(201).json(full);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', authorize('ADMIN', 'MANAGER'), async (req, res) => {
  try {
    await Department.update(req.body, { where: { id: parseInt(req.params.id) } });
    const dept = await Department.findByPk(parseInt(req.params.id));
    res.json(dept);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', authorize('ADMIN', 'MANAGER'), async (req, res) => {
  try {
    await Department.update({ deletedAt: new Date(), status: 'Inactive' }, { where: { id: parseInt(req.params.id) } });
    res.json({ message: 'Department soft-deleted.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
