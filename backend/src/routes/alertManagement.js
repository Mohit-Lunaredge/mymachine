import express from 'express';
import { Alert, AlertRule, Asset, User, Op } from '../models/index.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { getCompanyFilter } from '../middleware/tenantScope.js';

const router = express.Router();
router.use(authenticate);

// GET / - List active alerts
router.get('/', async (req, res) => {
  try {
    const companyFilter = getCompanyFilter(req);
    const where = { ...companyFilter };

    if (req.query.status) where.status = req.query.status;
    else where.status = 'active';

    if (req.query.severity) where.severity = req.query.severity;
    if (req.query.assetId) where.assetId = parseInt(req.query.assetId);
    if (req.query.type) where.type = req.query.type;

    const limit = parseInt(req.query.limit) || 100;
    const offset = parseInt(req.query.offset) || 0;

    const alerts = await Alert.findAndCountAll({
      where,
      include: [
        { model: AlertRule, as: 'alertRule', attributes: ['id', 'name', 'ruleType', 'severity'] },
      ],
      order: [['createdAt', 'DESC']],
      limit,
      offset,
    });

    res.json({ total: alerts.count, limit, offset, data: alerts.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /:id/acknowledge - Acknowledge an alert
router.put('/:id/acknowledge', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const companyFilter = getCompanyFilter(req);
    const alert = await Alert.findOne({ where: { id, ...companyFilter } });
    if (!alert) return res.status(404).json({ error: 'Alert not found.' });

    await alert.update({
      status: 'acknowledged',
      acknowledgedById: req.user.id,
      acknowledgedAt: new Date(),
    });

    res.json(alert);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /:id/resolve - Resolve an alert
router.put('/:id/resolve', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const companyFilter = getCompanyFilter(req);
    const alert = await Alert.findOne({ where: { id, ...companyFilter } });
    if (!alert) return res.status(404).json({ error: 'Alert not found.' });

    await alert.update({
      status: 'resolved',
      resolvedAt: new Date(),
    });

    res.json(alert);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /summary - Alert summary
router.get('/summary', async (req, res) => {
  try {
    const companyFilter = getCompanyFilter(req);

    const active = await Alert.count({ where: { status: 'active', ...companyFilter } });
    const acknowledged = await Alert.count({ where: { status: 'acknowledged', ...companyFilter } });
    const resolved = await Alert.count({ where: { status: 'resolved', ...companyFilter } });

    // By severity
    const critical = await Alert.count({ where: { status: 'active', severity: 'critical', ...companyFilter } });
    const high = await Alert.count({ where: { status: 'active', severity: 'High', ...companyFilter } });
    const medium = await Alert.count({ where: { status: 'active', severity: 'Medium', ...companyFilter } });
    const warning = await Alert.count({ where: { status: 'active', severity: 'warning', ...companyFilter } });
    const low = await Alert.count({ where: { status: 'active', severity: 'Low', ...companyFilter } });

    // Recent 24h
    const last24h = await Alert.count({
      where: {
        ...companyFilter,
        createdAt: { [Op.gte]: new Date(Date.now() - 24 * 60 * 60 * 1000) },
      },
    });

    res.json({
      active,
      acknowledged,
      resolved,
      total: active + acknowledged + resolved,
      last24h,
      bySeverity: { critical, high, medium, warning, low },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
