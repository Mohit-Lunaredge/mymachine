import express from 'express';
import { MaintenanceHistory, Component, WorkOrder, User } from '../models/index.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();
router.use(authenticate);

router.get('/', async (req, res) => {
  try {
    const { componentId, workOrderId } = req.query;
    const where = {};
    if (componentId) where.componentId = parseInt(componentId);
    if (workOrderId) where.workOrderId = parseInt(workOrderId);
    const history = await MaintenanceHistory.findAll({
      where,
      include: [
        { model: Component, as: 'component', attributes: ['id', 'name', 'code'] },
        { model: WorkOrder, as: 'workOrder', attributes: ['id', 'woNumber'] },
        { model: User, as: 'performedBy', attributes: ['id', 'name'] },
      ],
      order: [['performedAt', 'DESC']],
      limit: 200,
    });
    res.json(history);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const h = await MaintenanceHistory.findByPk(parseInt(req.params.id), {
      include: [
        { model: Component, as: 'component' },
        { model: WorkOrder, as: 'workOrder' },
        { model: User, as: 'performedBy' },
      ],
    });
    if (!h) return res.status(404).json({ error: 'Record not found.' });
    res.json(h);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { componentId, workOrderId, performedAt, runningHours, remarks, jobOutcome } = req.body;
    const record = await MaintenanceHistory.create({
      componentId,
      workOrderId: workOrderId || null,
      performedById: req.user.id,
      performedAt: performedAt ? new Date(performedAt) : new Date(),
      runningHours: runningHours ? parseFloat(runningHours) : null,
      remarks,
      jobOutcome: jobOutcome || 'Success',
    });
    const full = await MaintenanceHistory.findByPk(record.id, {
      include: [{ model: Component, as: 'component' }, { model: User, as: 'performedBy' }],
    });
    res.status(201).json(full);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { componentId, performedAt, runningHours, remarks, jobOutcome } = req.body;
    const data = {};
    if (componentId !== undefined) data.componentId = componentId;
    if (performedAt !== undefined) data.performedAt = new Date(performedAt);
    if (runningHours !== undefined) data.runningHours = runningHours ? parseFloat(runningHours) : null;
    if (remarks !== undefined) data.remarks = remarks;
    if (jobOutcome !== undefined) data.jobOutcome = jobOutcome;
    await MaintenanceHistory.update(data, { where: { id: parseInt(req.params.id) } });
    const record = await MaintenanceHistory.findByPk(parseInt(req.params.id), {
      include: [
        { model: Component, as: 'component' },
        { model: WorkOrder, as: 'workOrder' },
        { model: User, as: 'performedBy' },
      ],
    });
    res.json(record);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await MaintenanceHistory.destroy({ where: { id: parseInt(req.params.id) } });
    res.json({ message: 'Record deleted.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
