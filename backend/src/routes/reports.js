import express from 'express';
import {
  MaintenanceHistory, Component, WorkOrder, User, Vessel,
  SparePart, SparePartUsage, MaintenanceJob,
} from '../models/index.js';
import { authenticate } from '../middleware/auth.js';
import { Op } from 'sequelize';

const router = express.Router();
router.use(authenticate);

router.get('/maintenance-summary', async (req, res) => {
  try {
    const { vesselId, startDate, endDate } = req.query;
    const where = {};
    if (startDate && endDate) {
      where.performedAt = { [Op.gte]: new Date(startDate), [Op.lte]: new Date(endDate) };
    }
    const componentWhere = {};
    if (vesselId) componentWhere.vesselId = parseInt(vesselId);
    const history = await MaintenanceHistory.findAll({
      where,
      include: [
        { model: Component, as: 'component', where: Object.keys(componentWhere).length ? componentWhere : undefined },
        { model: WorkOrder, as: 'workOrder' },
        { model: User, as: 'performedBy' },
      ],
      order: [['performedAt', 'DESC']],
    });
    res.json(history);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/work-order-summary', async (req, res) => {
  try {
    const { vesselId, status } = req.query;
    const where = { deletedAt: null };
    if (vesselId) where.vesselId = parseInt(vesselId);
    if (status) where.status = status;
    const orders = await WorkOrder.findAll({
      where,
      include: [
        { model: Vessel, as: 'vessel' },
        { model: Component, as: 'component' },
        { model: MaintenanceJob, as: 'maintenanceJob' },
        { model: User, as: 'assignedTo' },
      ],
      order: [['createdAt', 'DESC']],
    });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/spare-parts-usage', async (req, res) => {
  try {
    const { vesselId, startDate, endDate } = req.query;
    const where = {};
    if (startDate && endDate) {
      where.createdAt = { [Op.gte]: new Date(startDate), [Op.lte]: new Date(endDate) };
    }
    const usages = await SparePartUsage.findAll({
      where,
      include: [
        { model: SparePart, as: 'sparePart' },
        { model: WorkOrder, include: [{ model: Vessel, as: 'vessel' }, { model: Component, as: 'component' }] },
      ],
      order: [['createdAt', 'DESC']],
    });
    let filtered = usages;
    if (vesselId) {
      filtered = usages.filter((u) => u.WorkOrder?.vesselId === parseInt(vesselId));
    }
    res.json(filtered);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/export/maintenance', async (req, res) => {
  try {
    const { vesselId, format } = req.query;
    const componentWhere = {};
    if (vesselId) componentWhere.vesselId = parseInt(vesselId);
    const history = await MaintenanceHistory.findAll({
      include: [
        { model: Component, as: 'component', where: Object.keys(componentWhere).length ? componentWhere : undefined },
        { model: WorkOrder, as: 'workOrder' },
        { model: User, as: 'performedBy' },
      ],
      order: [['performedAt', 'DESC']],
    });
    if (format === 'csv') {
      const headers = 'Component,Job,Performed By,Date,Running Hours,Remarks,Outcome\n';
      const rows = history.map(
        (h) =>
          `"${h.component?.name || ''}","${h.workOrder?.woNumber || ''}","${h.performedBy?.name || ''}","${h.performedAt?.toISOString().split('T')[0] || ''}","${h.runningHours || ''}","${(h.remarks || '').replace(/"/g, '""')}","${h.jobOutcome || ''}"`
      ).join('\n');
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', 'attachment; filename=maintenance-report.csv');
      return res.send(headers + rows);
    }
    res.json(history);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
