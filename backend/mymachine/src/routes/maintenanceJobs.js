import express from 'express';
import { MaintenanceJob, ComponentMaintenanceJob, Component } from '../models/index.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();
router.use(authenticate);

router.get('/', async (req, res) => {
  try {
    const { category } = req.query;
    const where = {};
    if (category) where.category = category;
    const jobs = await MaintenanceJob.findAll({ where, order: [['code', 'ASC']] });
    const result = [];
    for (const j of jobs) {
      const plain = j.toJSON();
      plain._count = { components: await ComponentMaintenanceJob.count({ where: { maintenanceJobId: j.id } }) };
      result.push(plain);
    }
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const job = await MaintenanceJob.findByPk(parseInt(req.params.id), {
      include: [{ model: ComponentMaintenanceJob, as: 'components', include: [{ model: Component, as: 'component' }] }],
    });
    if (!job) return res.status(404).json({ error: 'Maintenance job not found.' });
    res.json(job);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', authorize('ADMIN', 'MANAGER', 'SUPERVISOR'), async (req, res) => {
  try {
    const job = await MaintenanceJob.create(req.body);
    res.status(201).json(job);
  } catch (err) {
    if (err.name === 'SequelizeUniqueConstraintError') return res.status(400).json({ error: 'Job code already exists.' });
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', authorize('ADMIN', 'MANAGER', 'SUPERVISOR'), async (req, res) => {
  try {
    await MaintenanceJob.update(req.body, { where: { id: parseInt(req.params.id) } });
    const job = await MaintenanceJob.findByPk(parseInt(req.params.id));
    res.json(job);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', authorize('ADMIN', 'MANAGER'), async (req, res) => {
  try {
    await MaintenanceJob.destroy({ where: { id: parseInt(req.params.id) } });
    res.json({ message: 'Maintenance job deleted.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/:jobId/attach/:componentId', authorize('ADMIN', 'MANAGER', 'SUPERVISOR'), async (req, res) => {
  try {
    const { jobId, componentId } = req.params;
    await ComponentMaintenanceJob.create({ maintenanceJobId: parseInt(jobId), componentId: parseInt(componentId) });
    res.status(201).json({ message: 'Job attached to component.' });
  } catch (err) {
    if (err.name === 'SequelizeUniqueConstraintError') return res.status(400).json({ error: 'Job already attached to this component.' });
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:jobId/detach/:componentId', authorize('ADMIN', 'MANAGER', 'SUPERVISOR'), async (req, res) => {
  try {
    await ComponentMaintenanceJob.destroy({
      where: { maintenanceJobId: parseInt(req.params.jobId), componentId: parseInt(req.params.componentId) },
    });
    res.json({ message: 'Job detached from component.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
