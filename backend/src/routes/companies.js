import express from 'express';
import { Company, User, Asset, Vessel } from '../models/index.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { getCompanyFilter } from '../middleware/tenantScope.js';

const router = express.Router();
router.use(authenticate);

// GET / - List companies (SUPER_ADMIN sees all, others see own)
router.get('/', async (req, res) => {
  try {
    const roleCode = req.user.role?.code || '';
    let where = { deletedAt: null };
    if (roleCode !== 'SUPER_ADMIN') {
      if (!req.companyId) return res.json([]);
      where.id = req.companyId;
    }
    const companies = await Company.findAll({ where, order: [['name', 'ASC']] });
    res.json(companies);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /me - Get current user's company
router.get('/me', async (req, res) => {
  try {
    if (!req.companyId) return res.json(null);
    const company = await Company.findOne({ where: { id: req.companyId, deletedAt: null } });
    res.json(company);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /:id - Get company detail
router.get('/:id', async (req, res) => {
  try {
    const roleCode = req.user.role?.code || '';
    const id = parseInt(req.params.id);
    if (roleCode !== 'SUPER_ADMIN' && req.companyId !== id) {
      return res.status(403).json({ error: 'Access denied.' });
    }
    const company = await Company.findOne({ where: { id, deletedAt: null } });
    if (!company) return res.status(404).json({ error: 'Company not found.' });

    const plain = company.toJSON();
    plain._count = {
      users: await User.count({ where: { companyId: id, deletedAt: null } }),
      assets: await Asset.count({ where: { companyId: id, deletedAt: null } }),
      vessels: await Vessel.count({ where: { companyId: id, deletedAt: null } }),
    };
    res.json(plain);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST / - Create company (SUPER_ADMIN only)
router.post('/', authorize('SUPER_ADMIN'), async (req, res) => {
  try {
    const company = await Company.create(req.body);
    res.status(201).json(company);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /me - Update own company
router.put('/me', authorize('ADMIN', 'MANAGER'), async (req, res) => {
  try {
    if (!req.companyId) return res.status(404).json({ error: 'No company associated.' });
    await Company.update(req.body, { where: { id: req.companyId } });
    const company = await Company.findByPk(req.companyId);
    res.json(company);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /:id - Update company
router.put('/:id', authorize('SUPER_ADMIN', 'ADMIN'), async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const roleCode = req.user.role?.code || '';
    if (roleCode !== 'SUPER_ADMIN' && req.companyId !== id) {
      return res.status(403).json({ error: 'Access denied.' });
    }
    await Company.update(req.body, { where: { id } });
    const company = await Company.findByPk(id);
    res.json(company);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /:id - Soft delete company (SUPER_ADMIN only)
router.delete('/:id', authorize('SUPER_ADMIN'), async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await Company.update({ deletedAt: new Date(), isActive: false }, { where: { id } });
    res.json({ message: 'Company soft-deleted.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
