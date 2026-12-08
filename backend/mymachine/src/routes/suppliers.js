import express from 'express';
import { Supplier } from '../models/index.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();
router.use(authenticate);

router.get('/', async (req, res) => {
  try {
    const suppliers = await Supplier.findAll({ where: { deletedAt: null }, order: [['name', 'ASC']] });
    res.json(suppliers);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', authorize('ADMIN', 'SUPER_ADMIN', 'MANAGER'), async (req, res) => {
  try {
    const supplier = await Supplier.create(req.body);
    res.status(201).json(supplier);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', authorize('ADMIN', 'SUPER_ADMIN', 'MANAGER'), async (req, res) => {
  try {
    await Supplier.update(req.body, { where: { id: parseInt(req.params.id) } });
    const supplier = await Supplier.findByPk(parseInt(req.params.id));
    res.json(supplier);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
