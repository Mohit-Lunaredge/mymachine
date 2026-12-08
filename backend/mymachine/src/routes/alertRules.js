import express from 'express';
import { AlertRule, Company } from '../models/index.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { getCompanyFilter } from '../middleware/tenantScope.js';
import { evaluateAlertRules } from '../services/alertEngine.js';

const router = express.Router();
router.use(authenticate);

// GET / - List alert rules
router.get('/', async (req, res) => {
  try {
    const companyFilter = getCompanyFilter(req);
    const where = { deletedAt: null, ...companyFilter };
    if (req.query.ruleType) where.ruleType = req.query.ruleType;
    if (req.query.isActive !== undefined) where.isActive = req.query.isActive === 'true';

    const rules = await AlertRule.findAll({
      where,
      include: [{ model: Company, as: 'company', attributes: ['id', 'name', 'code'] }],
      order: [['name', 'ASC']],
    });
    res.json(rules);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /:id - Get rule detail
router.get('/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const companyFilter = getCompanyFilter(req);
    const rule = await AlertRule.findOne({
      where: { id, deletedAt: null, ...companyFilter },
      include: [{ model: Company, as: 'company' }],
    });
    if (!rule) return res.status(404).json({ error: 'Alert rule not found.' });
    res.json(rule);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST / - Create alert rule
router.post('/', authorize('SUPER_ADMIN', 'ADMIN', 'FLEET_MANAGER', 'MANAGER'), async (req, res) => {
  try {
    const data = { ...req.body };
    if (!data.companyId && req.companyId) data.companyId = req.companyId;
    const rule = await AlertRule.create(data);
    res.status(201).json(rule);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /:id - Update alert rule
router.put('/:id', authorize('SUPER_ADMIN', 'ADMIN', 'FLEET_MANAGER', 'MANAGER'), async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const companyFilter = getCompanyFilter(req);
    await AlertRule.update(req.body, { where: { id, ...companyFilter } });
    const rule = await AlertRule.findByPk(id);
    res.json(rule);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /:id - Soft delete alert rule
router.delete('/:id', authorize('SUPER_ADMIN', 'ADMIN', 'FLEET_MANAGER', 'MANAGER'), async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const companyFilter = getCompanyFilter(req);
    await AlertRule.update({ deletedAt: new Date(), isActive: false }, { where: { id, ...companyFilter } });
    res.json({ message: 'Alert rule soft-deleted.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /evaluate - Manually trigger alert evaluation
router.post('/evaluate', authorize('SUPER_ADMIN', 'ADMIN', 'FLEET_MANAGER'), async (req, res) => {
  try {
    const { assetId, telemetryType, value } = req.body;
    if (!assetId || !telemetryType || value === undefined) {
      return res.status(400).json({ error: 'assetId, telemetryType, and value are required.' });
    }
    const alerts = await evaluateAlertRules(assetId, telemetryType, value);
    res.json({ triggeredAlerts: alerts.length, alerts });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
