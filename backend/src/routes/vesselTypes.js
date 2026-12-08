import express from 'express';
import { VesselType } from '../models/index.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();
router.use(authenticate);

router.get('/', async (req, res) => {
  try {
    const types = await VesselType.findAll({ where: { deletedAt: null }, order: [['name', 'ASC']] });
    res.json(types);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', authorize('ADMIN', 'SUPER_ADMIN', 'FLEET_MANAGER'), async (req, res) => {
  try {
    const type = await VesselType.create(req.body);
    res.status(201).json(type);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
