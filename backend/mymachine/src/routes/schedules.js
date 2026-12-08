import express from 'express';
import { MaintenanceSchedule, Component, MaintenanceJob, Vessel } from '../models/index.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { recalculateSchedule } from '../services/schedulingEngine.js';
import { Op } from 'sequelize';

const router = express.Router();
router.use(authenticate);

const scheduleIncludes = [
  { model: Component, as: 'component' },
  { model: MaintenanceJob, as: 'maintenanceJob' },
  { model: Vessel, as: 'vessel', attributes: ['id', 'name'] },
];

router.get('/', async (req, res) => {
  try {
    const { vesselId, overdue, upcoming } = req.query;
    const where = { deletedAt: null };
    if (vesselId) where.vesselId = parseInt(vesselId);
    if (overdue === 'true') where.isOverdue = true;
    if (upcoming === 'true') {
      where.isOverdue = false;
      where.nextDueAt = { [Op.gte]: new Date() };
    }
    const schedules = await MaintenanceSchedule.findAll({
      where,
      include: scheduleIncludes,
      order: [['nextDueAt', 'ASC']],
    });
    res.json(schedules);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const sched = await MaintenanceSchedule.findOne({
      where: { id: parseInt(req.params.id), deletedAt: null },
      include: [{ model: Component, as: 'component' }, { model: MaintenanceJob, as: 'maintenanceJob' }, { model: Vessel, as: 'vessel' }],
    });
    if (!sched) return res.status(404).json({ error: 'Schedule not found.' });
    res.json(sched);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', authorize('ADMIN', 'MANAGER', 'SUPERVISOR'), async (req, res) => {
  try {
    const { componentId, maintenanceJobId, vesselId, intervalType, intervalValue, lastDoneAt, lastDoneHours } = req.body;
    const component = await Component.findByPk(componentId);
    const schedule = await MaintenanceSchedule.create({
      componentId,
      maintenanceJobId,
      vesselId,
      intervalType,
      intervalValue: intervalValue || 0,
      lastDoneAt: lastDoneAt ? new Date(lastDoneAt) : null,
      lastDoneHours: lastDoneHours ? parseFloat(lastDoneHours) : null,
    });
    const recalc = recalculateSchedule(schedule, component);
    await schedule.update(recalc);
    const updated = await MaintenanceSchedule.findByPk(schedule.id, { include: scheduleIncludes });
    res.status(201).json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', authorize('ADMIN', 'MANAGER', 'SUPERVISOR'), async (req, res) => {
  try {
    const sched = await MaintenanceSchedule.findByPk(parseInt(req.params.id), {
      include: [{ model: Component, as: 'component' }],
    });
    if (!sched) return res.status(404).json({ error: 'Schedule not found.' });
    const data = { ...req.body };
    if (data.lastDoneAt) data.lastDoneAt = new Date(data.lastDoneAt);
    await sched.update(data);
    const recalc = recalculateSchedule(sched, sched.component);
    await sched.update(recalc);
    const final = await MaintenanceSchedule.findByPk(parseInt(req.params.id), { include: scheduleIncludes });
    res.json(final);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/:id/recalculate', authorize('ADMIN', 'MANAGER', 'SUPERVISOR'), async (req, res) => {
  try {
    const sched = await MaintenanceSchedule.findOne({
      where: { id: parseInt(req.params.id), deletedAt: null },
      include: [{ model: Component, as: 'component' }],
    });
    if (!sched) return res.status(404).json({ error: 'Schedule not found.' });
    const recalc = recalculateSchedule(sched, sched.component);
    await sched.update(recalc);
    const updated = await MaintenanceSchedule.findByPk(parseInt(req.params.id), { include: scheduleIncludes });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', authorize('ADMIN', 'MANAGER'), async (req, res) => {
  try {
    await MaintenanceSchedule.update(
      { deletedAt: new Date(), status: 'Inactive' },
      { where: { id: parseInt(req.params.id) } }
    );
    res.json({ message: 'Schedule soft-deleted.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
