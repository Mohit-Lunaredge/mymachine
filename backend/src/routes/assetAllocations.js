import express from 'express';
import { AssetAllocation, Asset, Project } from '../models/index.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { getCompanyFilter } from '../middleware/tenantScope.js';

const router = express.Router();
router.use(authenticate);

// GET / - List allocations
router.get('/', async (req, res) => {
  try {
    const where = {};
    if (req.query.assetId) where.assetId = parseInt(req.query.assetId);
    if (req.query.projectId) where.projectId = parseInt(req.query.projectId);
    if (req.query.status) where.status = req.query.status;

    const allocations = await AssetAllocation.findAll({
      where,
      include: [
        { model: Asset, as: 'asset', attributes: ['id', 'name', 'assetCode', 'status'] },
        { model: Project, as: 'project', attributes: ['id', 'name', 'code', 'status'] },
      ],
      order: [['createdAt', 'DESC']],
    });
    res.json(allocations);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST / - Allocate asset to project
router.post('/', authorize('SUPER_ADMIN', 'ADMIN', 'FLEET_MANAGER', 'MANAGER'), async (req, res) => {
  try {
    const allocation = await AssetAllocation.create(req.body);
    res.status(201).json(allocation);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /:id - Update/release allocation
router.put('/:id', authorize('SUPER_ADMIN', 'ADMIN', 'FLEET_MANAGER', 'MANAGER'), async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const allocation = await AssetAllocation.findByPk(id);
    if (!allocation) return res.status(404).json({ error: 'Allocation not found.' });

    // If releasing, set allocatedTo and status
    if (req.body.status === 'released' && !req.body.allocatedTo) {
      req.body.allocatedTo = new Date();
    }

    await allocation.update(req.body);
    res.json(allocation);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /:id - Delete allocation
router.delete('/:id', authorize('SUPER_ADMIN', 'ADMIN', 'FLEET_MANAGER', 'MANAGER'), async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await AssetAllocation.destroy({ where: { id } });
    res.json({ message: 'Allocation deleted.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
