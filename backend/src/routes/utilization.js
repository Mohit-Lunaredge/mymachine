import express from 'express';
import { UtilizationLog, Asset, Op } from '../models/index.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { getCompanyFilter } from '../middleware/tenantScope.js';
import { calculateDailyUtilization } from '../services/utilizationCalculator.js';

const router = express.Router();
router.use(authenticate);

// GET /summary - Fleet-wide utilization summary
router.get('/summary', async (req, res) => {
  try {
    const companyFilter = getCompanyFilter(req);
    const assetWhere = { deletedAt: null, status: 'Active', ...companyFilter };
    const assets = await Asset.findAll({ where: assetWhere, attributes: ['id', 'name', 'assetCode'] });
    const assetIds = assets.map(a => a.id);

    if (assetIds.length === 0) return res.json([]);

    const logWhere = { assetId: { [Op.in]: assetIds } };
    if (req.query.startDate || req.query.endDate) {
      logWhere.date = {};
      if (req.query.startDate) logWhere.date[Op.gte] = req.query.startDate;
      if (req.query.endDate) logWhere.date[Op.lte] = req.query.endDate;
    }

    const logs = await UtilizationLog.findAll({ where: logWhere, order: [['date', 'DESC']] });

    // Aggregate by asset
    const summary = {};
    for (const asset of assets) {
      summary[asset.id] = {
        assetId: asset.id,
        assetName: asset.name,
        assetCode: asset.assetCode,
        avgUtilization: 0,
        totalOperatingHours: 0,
        totalDownHours: 0,
        totalFuelConsumed: 0,
        dayCount: 0,
      };
    }

    for (const log of logs) {
      const s = summary[log.assetId];
      if (!s) continue;
      s.totalOperatingHours += parseFloat(log.operatingHours || 0);
      s.totalDownHours += parseFloat(log.downHours || 0);
      s.totalFuelConsumed += parseFloat(log.fuelConsumed || 0);
      s.avgUtilization += parseFloat(log.utilizationPercent || 0);
      s.dayCount++;
    }

    for (const key of Object.keys(summary)) {
      const s = summary[key];
      if (s.dayCount > 0) s.avgUtilization = (s.avgUtilization / s.dayCount).toFixed(2);
    }

    res.json(Object.values(summary));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /by-project/:projectId - Utilization by project
router.get('/by-project/:projectId', async (req, res) => {
  try {
    const projectId = parseInt(req.params.projectId);
    const where = { projectId };
    if (req.query.startDate || req.query.endDate) {
      where.date = {};
      if (req.query.startDate) where.date[Op.gte] = req.query.startDate;
      if (req.query.endDate) where.date[Op.lte] = req.query.endDate;
    }

    const logs = await UtilizationLog.findAll({
      where,
      order: [['date', 'DESC']],
    });
    res.json(logs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /calculate - Trigger daily rollup calculation
router.post('/calculate', authorize('SUPER_ADMIN', 'ADMIN', 'FLEET_MANAGER'), async (req, res) => {
  try {
    const { assetId, date } = req.body;
    if (!assetId || !date) {
      return res.status(400).json({ error: 'assetId and date (YYYY-MM-DD) are required.' });
    }
    const record = await calculateDailyUtilization(assetId, date);
    res.json(record);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET / - All utilization logs
router.get('/', async (req, res) => {
  try {
    const companyFilter = getCompanyFilter(req);
    const assetWhere = { deletedAt: null, ...companyFilter };
    const assets = await Asset.findAll({ where: assetWhere, attributes: ['id'] });
    const assetIds = assets.map(a => a.id);
    if (assetIds.length === 0) return res.json([]);

    const where = { assetId: { [Op.in]: assetIds } };
    if (req.query.startDate || req.query.endDate) {
      where.date = {};
      if (req.query.startDate) where.date[Op.gte] = req.query.startDate;
      if (req.query.endDate) where.date[Op.lte] = req.query.endDate;
    }

    const logs = await UtilizationLog.findAll({
      where,
      include: [{ model: Asset, as: 'Asset', attributes: ['id', 'name', 'assetCode'] }],
      order: [['date', 'DESC']],
    });
    res.json(logs.map(l => ({ ...l.toJSON(), asset: l.Asset })));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /:assetId - Single asset utilization
router.get('/:assetId', async (req, res) => {
  try {
    const assetId = parseInt(req.params.assetId);
    const where = { assetId };
    if (req.query.startDate || req.query.endDate) {
      where.date = {};
      if (req.query.startDate) where.date[Op.gte] = req.query.startDate;
      if (req.query.endDate) where.date[Op.lte] = req.query.endDate;
    }

    const logs = await UtilizationLog.findAll({
      where,
      order: [['date', 'DESC']],
    });
    res.json(logs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
