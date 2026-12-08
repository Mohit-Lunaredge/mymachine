import express from 'express';
import { Project, Company, AssetAllocation, Asset } from '../models/index.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { getCompanyFilter } from '../middleware/tenantScope.js';

const router = express.Router();
router.use(authenticate);

// GET / - List projects
router.get('/', async (req, res) => {
  try {
    const companyFilter = getCompanyFilter(req);
    const where = { deletedAt: null, ...companyFilter };
    if (req.query.status) where.status = req.query.status;

    const projects = await Project.findAll({
      where,
      include: [{ model: Company, as: 'company', attributes: ['id', 'name', 'code'] }],
      order: [['createdAt', 'DESC']],
    });

    // Add allocation counts
    const result = [];
    for (const p of projects) {
      const plain = p.toJSON();
      plain._count = {
        allocations: await AssetAllocation.count({ where: { projectId: p.id } }),
      };
      result.push(plain);
    }

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /:id - Get project detail
router.get('/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const companyFilter = getCompanyFilter(req);
    const project = await Project.findOne({
      where: { id, deletedAt: null, ...companyFilter },
      include: [
        { model: Company, as: 'company' },
        {
          model: AssetAllocation, as: 'allocations',
          include: [{ model: Asset, as: 'asset', attributes: ['id', 'name', 'assetCode', 'status'] }],
        },
      ],
    });
    if (!project) return res.status(404).json({ error: 'Project not found.' });
    res.json(project);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST / - Create project
router.post('/', authorize('SUPER_ADMIN', 'ADMIN', 'FLEET_MANAGER', 'MANAGER'), async (req, res) => {
  try {
    const data = { ...req.body };
    if (!data.companyId && req.companyId) data.companyId = req.companyId;
    const project = await Project.create(data);
    res.status(201).json(project);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /:id - Update project
router.put('/:id', authorize('SUPER_ADMIN', 'ADMIN', 'FLEET_MANAGER', 'MANAGER'), async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const companyFilter = getCompanyFilter(req);
    await Project.update(req.body, { where: { id, ...companyFilter } });
    const project = await Project.findByPk(id);
    res.json(project);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /:id - Soft delete project
router.delete('/:id', authorize('SUPER_ADMIN', 'ADMIN', 'FLEET_MANAGER', 'MANAGER'), async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const companyFilter = getCompanyFilter(req);
    await Project.update({ deletedAt: new Date(), status: 'Cancelled' }, { where: { id, ...companyFilter } });
    res.json({ message: 'Project soft-deleted.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
