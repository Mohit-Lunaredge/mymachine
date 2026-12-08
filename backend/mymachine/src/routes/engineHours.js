import express from 'express';
import { EngineHoursLog, Asset, Op } from '../models/index.js';
import { authenticate } from '../middleware/auth.js';
import { getCompanyFilter } from '../middleware/tenantScope.js';

const router = express.Router();
router.use(authenticate);

// GET / - List engine hours logs
router.get('/', async (req, res) => {
  try {
    const where = {};
    if (req.query.assetId) where.assetId = parseInt(req.query.assetId);
    if (req.query.source) where.source = req.query.source;
    if (req.query.startDate || req.query.endDate) {
      where.recordedAt = {};
      if (req.query.startDate) where.recordedAt[Op.gte] = new Date(req.query.startDate);
      if (req.query.endDate) where.recordedAt[Op.lte] = new Date(req.query.endDate);
    }

    const limit = parseInt(req.query.limit) || 100;
    const offset = parseInt(req.query.offset) || 0;

    const logs = await EngineHoursLog.findAndCountAll({
      where,
      order: [['recordedAt', 'DESC']],
      limit,
      offset,
    });

    res.json({ total: logs.count, limit, offset, data: logs.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST / - Log a reading
router.post('/', async (req, res) => {
  try {
    const data = { ...req.body };
    // Auto-calculate operating hours if previous and current given
    if (data.previousReading && data.currentReading && !data.operatingHours) {
      data.operatingHours = parseFloat(data.currentReading) - parseFloat(data.previousReading);
    }
    const log = await EngineHoursLog.create(data);
    res.status(201).json(log);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /summary - Summary by asset
router.get('/summary', async (req, res) => {
  try {
    const where = {};
    if (req.query.assetId) where.assetId = parseInt(req.query.assetId);
    if (req.query.startDate || req.query.endDate) {
      where.recordedAt = {};
      if (req.query.startDate) where.recordedAt[Op.gte] = new Date(req.query.startDate);
      if (req.query.endDate) where.recordedAt[Op.lte] = new Date(req.query.endDate);
    }

    const logs = await EngineHoursLog.findAll({ where, order: [['recordedAt', 'ASC']] });

    const summary = {};
    for (const log of logs) {
      const key = log.assetId;
      if (!summary[key]) {
        summary[key] = {
          assetId: key,
          totalOperatingHours: 0,
          totalIdleHours: 0,
          latestReading: 0,
          recordCount: 0,
        };
      }
      summary[key].totalOperatingHours += parseFloat(log.operatingHours || 0);
      summary[key].totalIdleHours += parseFloat(log.idleHours || 0);
      summary[key].latestReading = parseFloat(log.currentReading || 0);
      summary[key].recordCount++;
    }

    res.json(Object.values(summary));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /:assetId/history - History for specific asset
router.get('/:assetId/history', async (req, res) => {
  try {
    const assetId = parseInt(req.params.assetId);
    const where = { assetId };

    if (req.query.startDate || req.query.endDate) {
      where.recordedAt = {};
      if (req.query.startDate) where.recordedAt[Op.gte] = new Date(req.query.startDate);
      if (req.query.endDate) where.recordedAt[Op.lte] = new Date(req.query.endDate);
    }

    const logs = await EngineHoursLog.findAll({
      where,
      order: [['recordedAt', 'DESC']],
    });

    res.json(logs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
