import express from 'express';
import { ComponentType } from '../models/index.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();
router.use(authenticate);

router.get('/', async (req, res) => {
  try {
    const types = await ComponentType.findAll({ where: { deletedAt: null }, order: [['name', 'ASC']] });
    res.json(types);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', authorize('ADMIN', 'SUPER_ADMIN', 'MANAGER'), async (req, res) => {
  try {
    const type = await ComponentType.create(req.body);
    res.status(201).json(type);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
