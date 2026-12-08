import express from 'express';
import {
  MaintenanceSchedule, Component, MaintenanceJob, WorkOrder, SparePart, Vessel, VesselType,
} from '../models/index.js';
import { authenticate } from '../middleware/auth.js';
import { Op } from 'sequelize';
import sequelize from '../config/database.js';

const router = express.Router();
router.use(authenticate);

router.get('/analytics', async (req, res) => {
  try {
    const { vesselId } = req.query;
    const vesselWhere = vesselId ? { vesselId: parseInt(vesselId) } : {};
    const woWhere = { deletedAt: null, ...vesselWhere };

    const [upcomingCount, overdueCount, lowStockCount, recentWorkOrders, vessels] = await Promise.all([
      MaintenanceSchedule.count({
        where: { ...vesselWhere, deletedAt: null, isOverdue: false, nextDueAt: { [Op.not]: null, [Op.gte]: new Date() } },
      }),
      MaintenanceSchedule.count({ where: { ...vesselWhere, deletedAt: null, isOverdue: true } }),
      SparePart.count({ where: { ...vesselWhere, deletedAt: null, isLowStock: true } }),
      WorkOrder.findAll({
        where: woWhere,
        limit: 10,
        include: [
          { model: Vessel, as: 'vessel' },
          { model: Component, as: 'component' },
          { model: MaintenanceJob, as: 'maintenanceJob' },
        ],
        order: [['createdAt', 'DESC']],
      }),
      Vessel.findAll({
        where: { deletedAt: null },
        attributes: ['id', 'name', 'imoNumber'],
        include: [{ model: VesselType, as: 'vesselType', attributes: ['id', 'name'] }],
      }),
    ]);

    // Work order status distribution
    const workOrderStats = await WorkOrder.findAll({
      where: woWhere,
      attributes: ['status', [sequelize.fn('COUNT', sequelize.col('status')), '_count']],
      group: ['status'],
      raw: true,
    });

    // Completion by month
    const completedWOs = await WorkOrder.findAll({
      where: { ...woWhere, status: 'Completed' },
      attributes: ['completedAt'],
      raw: true,
    });
    const completionByMonthMap = {};
    completedWOs.forEach((wo) => {
      if (wo?.completedAt) {
        const d = new Date(wo.completedAt);
        const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
        completionByMonthMap[key] = (completionByMonthMap[key] || 0) + 1;
      }
    });

    const [upcoming, overdue, lowStock] = await Promise.all([
      MaintenanceSchedule.findAll({
        where: { ...vesselWhere, deletedAt: null, isOverdue: false, nextDueAt: { [Op.not]: null, [Op.gte]: new Date() } },
        limit: 10,
        include: [{ model: Component, as: 'component' }, { model: MaintenanceJob, as: 'maintenanceJob' }],
        order: [['nextDueAt', 'ASC']],
      }),
      MaintenanceSchedule.findAll({
        where: { ...vesselWhere, deletedAt: null, isOverdue: true },
        limit: 10,
        include: [{ model: Component, as: 'component' }, { model: MaintenanceJob, as: 'maintenanceJob' }],
        order: [['nextDueAt', 'ASC']],
      }),
      SparePart.findAll({
        where: { ...vesselWhere, deletedAt: null, isLowStock: true },
        limit: 10,
      }),
    ]);

    res.json({
      stats: { upcomingCount, overdueCount, lowStockCount },
      workOrderStatusDistribution: workOrderStats.map((s) => ({ status: s.status, _count: { status: parseInt(s._count) } })),
      completionByMonth: Object.entries(completionByMonthMap).map(([month, count]) => ({ month, count })),
      upcoming,
      overdue,
      lowStock,
      recentWorkOrders,
      vessels,
    });
  } catch (err) {
    console.error('[Dashboard] analytics error:', err);
    res.status(500).json({ error: err.message });
  }
});

router.get('/calendar', async (req, res) => {
  try {
    const { vesselId, start, end } = req.query;
    const where = { deletedAt: null };
    if (vesselId) where.vesselId = parseInt(vesselId);
    if (start && end) {
      where[Op.or] = [
        { nextDueAt: { [Op.gte]: new Date(start), [Op.lte]: new Date(end) } },
        { lastDoneAt: { [Op.gte]: new Date(start), [Op.lte]: new Date(end) } },
      ];
    }
    const schedules = await MaintenanceSchedule.findAll({
      where,
      include: [{ model: Component, as: 'component' }, { model: MaintenanceJob, as: 'maintenanceJob' }],
    });
    const events = schedules.flatMap((s) => [
      ...(s.nextDueAt ? [{
        id: s.id,
        title: `${s.maintenanceJob?.name || 'Job'} - ${s.component?.name || 'Component'}`,
        start: s.nextDueAt,
        type: 'due',
        color: s.isOverdue ? '#ff4d4f' : '#1890ff',
      }] : []),
    ]);
    res.json(events);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
