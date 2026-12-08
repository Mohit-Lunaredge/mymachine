import express from 'express';
import { FuelLog, Asset, Op, sequelize } from '../models/index.js';
import { authenticate } from '../middleware/auth.js';
import { getCompanyFilter } from '../middleware/tenantScope.js';

const router = express.Router();
router.use(authenticate);

// GET / - List fuel logs with filters
router.get('/', async (req, res) => {
  try {
    const companyFilter = getCompanyFilter(req);
    const where = { ...companyFilter };

    if (req.query.assetId) where.assetId = parseInt(req.query.assetId);
    if (req.query.type) where.type = req.query.type;
    if (req.query.startDate || req.query.endDate) {
      where.recordedAt = {};
      if (req.query.startDate) where.recordedAt[Op.gte] = new Date(req.query.startDate);
      if (req.query.endDate) where.recordedAt[Op.lte] = new Date(req.query.endDate);
    }

    const limit = parseInt(req.query.limit) || 100;
    const offset = parseInt(req.query.offset) || 0;

    const logs = await FuelLog.findAndCountAll({
      where,
      include: [{ model: Asset, as: undefined, attributes: ['id', 'name', 'assetCode'] }],
      order: [['recordedAt', 'DESC']],
      limit,
      offset,
    });

    res.json({ total: logs.count, limit, offset, data: logs.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST / - Create fuel log
router.post('/', async (req, res) => {
  try {
    const data = { ...req.body };
    if (!data.companyId && req.companyId) data.companyId = req.companyId;
    if (data.quantity && data.costPerUnit && !data.totalCost) {
      data.totalCost = parseFloat(data.quantity) * parseFloat(data.costPerUnit);
    }
    const log = await FuelLog.create(data);
    res.status(201).json(log);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /summary - Aggregated fuel summary by asset
router.get('/summary', async (req, res) => {
  try {
    const companyFilter = getCompanyFilter(req);
    const where = { ...companyFilter };

    if (req.query.startDate || req.query.endDate) {
      where.recordedAt = {};
      if (req.query.startDate) where.recordedAt[Op.gte] = new Date(req.query.startDate);
      if (req.query.endDate) where.recordedAt[Op.lte] = new Date(req.query.endDate);
    }

    const logs = await FuelLog.findAll({ where });

    // Aggregate by asset
    const summary = {};
    for (const log of logs) {
      const key = log.assetId;
      if (!summary[key]) {
        summary[key] = { assetId: key, totalQuantity: 0, totalCost: 0, count: 0, byType: {} };
      }
      summary[key].totalQuantity += parseFloat(log.quantity || 0);
      summary[key].totalCost += parseFloat(log.totalCost || 0);
      summary[key].count++;
      if (!summary[key].byType[log.type]) {
        summary[key].byType[log.type] = { quantity: 0, cost: 0, count: 0 };
      }
      summary[key].byType[log.type].quantity += parseFloat(log.quantity || 0);
      summary[key].byType[log.type].cost += parseFloat(log.totalCost || 0);
      summary[key].byType[log.type].count++;
    }

    const summaryArr = Object.values(summary);
    const totalConsumption = summaryArr.reduce((s, a) => s + a.totalQuantity, 0);
    const totalCost = summaryArr.reduce((s, a) => s + a.totalCost, 0);
    const averagePerAsset = summaryArr.length > 0 ? totalConsumption / summaryArr.length : 0;
    res.json({ totalConsumption, totalCost, averagePerAsset, byAsset: summaryArr });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /:assetId/history - Fuel history for specific asset
router.get('/:assetId/history', async (req, res) => {
  try {
    const assetId = parseInt(req.params.assetId);
    const where = { assetId };

    if (req.query.startDate || req.query.endDate) {
      where.recordedAt = {};
      if (req.query.startDate) where.recordedAt[Op.gte] = new Date(req.query.startDate);
      if (req.query.endDate) where.recordedAt[Op.lte] = new Date(req.query.endDate);
    }

    const logs = await FuelLog.findAll({
      where,
      order: [['recordedAt', 'DESC']],
    });

    res.json(logs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
