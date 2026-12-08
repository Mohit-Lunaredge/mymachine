import express from 'express';
import { DowntimeLog, Asset, Company, Op } from '../models/index.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { getCompanyFilter } from '../middleware/tenantScope.js';

const router = express.Router();
router.use(authenticate);

// GET / - List downtime logs
router.get('/', async (req, res) => {
  try {
    const companyFilter = getCompanyFilter(req);
    const where = { ...companyFilter };
    if (req.query.assetId) where.assetId = parseInt(req.query.assetId);
    if (req.query.reason) where.reason = req.query.reason;
    if (req.query.startDate || req.query.endDate) {
      where.startTime = {};
      if (req.query.startDate) where.startTime[Op.gte] = new Date(req.query.startDate);
      if (req.query.endDate) where.startTime[Op.lte] = new Date(req.query.endDate);
    }

    const limit = parseInt(req.query.limit) || 100;
    const offset = parseInt(req.query.offset) || 0;

    const logs = await DowntimeLog.findAndCountAll({
      where,
      include: [
        { model: Asset, as: 'asset', attributes: ['id', 'name', 'assetCode'] },
      ],
      order: [['startTime', 'DESC']],
      limit,
      offset,
    });

    res.json({ total: logs.count, limit, offset, data: logs.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /:id - Get downtime log detail
router.get('/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const companyFilter = getCompanyFilter(req);
    const log = await DowntimeLog.findOne({
      where: { id, ...companyFilter },
      include: [{ model: Asset, as: 'asset' }],
    });
    if (!log) return res.status(404).json({ error: 'Downtime log not found.' });
    res.json(log);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST / - Create downtime log
router.post('/', async (req, res) => {
  try {
    const data = { ...req.body };
    if (!data.companyId && req.companyId) data.companyId = req.companyId;

    // Auto-calculate duration if start and end provided
    if (data.startTime && data.endTime && !data.durationHours) {
      const start = new Date(data.startTime);
      const end = new Date(data.endTime);
      data.durationHours = ((end - start) / (1000 * 60 * 60)).toFixed(2);
    }

    const log = await DowntimeLog.create(data);
    res.status(201).json(log);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /:id - Update downtime log
router.put('/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const companyFilter = getCompanyFilter(req);
    const log = await DowntimeLog.findOne({ where: { id, ...companyFilter } });
    if (!log) return res.status(404).json({ error: 'Downtime log not found.' });

    const data = { ...req.body };
    // Recalculate duration if times changed
    const startTime = data.startTime || log.startTime;
    const endTime = data.endTime || log.endTime;
    if (startTime && endTime && !data.durationHours) {
      const start = new Date(startTime);
      const end = new Date(endTime);
      data.durationHours = ((end - start) / (1000 * 60 * 60)).toFixed(2);
    }

    await log.update(data);
    res.json(log);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /:id - Delete downtime log
router.delete('/:id', authorize('SUPER_ADMIN', 'ADMIN', 'FLEET_MANAGER', 'MANAGER'), async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const companyFilter = getCompanyFilter(req);
    await DowntimeLog.destroy({ where: { id, ...companyFilter } });
    res.json({ message: 'Downtime log deleted.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
