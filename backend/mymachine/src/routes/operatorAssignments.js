import express from 'express';
import { OperatorAssignment, User, Asset, Project } from '../models/index.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { getCompanyFilter } from '../middleware/tenantScope.js';

const router = express.Router();
router.use(authenticate);

// GET / - List operator assignments
router.get('/', async (req, res) => {
  try {
    const where = {};
    if (req.query.userId) where.userId = parseInt(req.query.userId);
    if (req.query.assetId) where.assetId = parseInt(req.query.assetId);
    if (req.query.projectId) where.projectId = parseInt(req.query.projectId);
    if (req.query.status) where.status = req.query.status;

    const assignments = await OperatorAssignment.findAll({
      where,
      include: [
        { model: User, as: 'user', attributes: ['id', 'name', 'email'] },
        { model: Asset, as: 'asset', attributes: ['id', 'name', 'assetCode'] },
        { model: Project, as: 'project', attributes: ['id', 'name', 'code'] },
      ],
      order: [['createdAt', 'DESC']],
    });
    res.json(assignments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST / - Create assignment
router.post('/', authorize('SUPER_ADMIN', 'ADMIN', 'FLEET_MANAGER', 'MANAGER', 'SUPERVISOR'), async (req, res) => {
  try {
    const assignment = await OperatorAssignment.create(req.body);
    res.status(201).json(assignment);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /:id - Update assignment
router.put('/:id', authorize('SUPER_ADMIN', 'ADMIN', 'FLEET_MANAGER', 'MANAGER', 'SUPERVISOR'), async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const assignment = await OperatorAssignment.findByPk(id);
    if (!assignment) return res.status(404).json({ error: 'Assignment not found.' });
    await assignment.update(req.body);
    res.json(assignment);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /:id - Delete assignment
router.delete('/:id', authorize('SUPER_ADMIN', 'ADMIN', 'FLEET_MANAGER', 'MANAGER', 'SUPERVISOR'), async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await OperatorAssignment.destroy({ where: { id } });
    res.json({ message: 'Assignment deleted.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
