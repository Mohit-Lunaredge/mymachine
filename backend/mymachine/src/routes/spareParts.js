import express from 'express';
import { SparePart, Vessel, SparePartComponent, SparePartUsage, Component } from '../models/index.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();
router.use(authenticate);

router.get('/', async (req, res) => {
  try {
    const { vesselId, lowStock } = req.query;
    const where = { deletedAt: null };
    if (vesselId) where.vesselId = parseInt(vesselId);
    if (lowStock === 'true') where.isLowStock = true;
    const parts = await SparePart.findAll({
      where,
      include: [{ model: Vessel, as: 'vessel', attributes: ['id', 'name'] }],
      order: [['code', 'ASC']],
    });
    const result = [];
    for (const p of parts) {
      const plain = p.toJSON();
      plain._count = { componentLinks: await SparePartComponent.count({ where: { sparePartId: p.id } }) };
      result.push(plain);
    }
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const part = await SparePart.findOne({
      where: { id: parseInt(req.params.id), deletedAt: null },
      include: [
        { model: Vessel, as: 'vessel' },
        { model: SparePartComponent, as: 'componentLinks', include: [{ model: Component, as: 'component' }] },
        { model: SparePartUsage, as: 'usages' },
      ],
    });
    if (!part) return res.status(404).json({ error: 'Spare part not found.' });
    res.json(part);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', authorize('ADMIN', 'MANAGER', 'SUPERVISOR'), async (req, res) => {
  try {
    const data = { ...req.body };
    data.isLowStock = (data.currentStock || 0) <= (data.minStock || 0);
    const part = await SparePart.create(data);
    const full = await SparePart.findByPk(part.id, {
      include: [{ model: Vessel, as: 'vessel', attributes: ['id', 'name'] }],
    });
    res.status(201).json(full);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', authorize('ADMIN', 'MANAGER', 'SUPERVISOR'), async (req, res) => {
  try {
    const data = { ...req.body };
    if (data.currentStock !== undefined && data.minStock !== undefined) {
      data.isLowStock = data.currentStock <= data.minStock;
    }
    await SparePart.update(data, { where: { id: parseInt(req.params.id) } });
    const part = await SparePart.findByPk(parseInt(req.params.id), {
      include: [{ model: Vessel, as: 'vessel' }],
    });
    res.json(part);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/:id/adjust', authorize('ADMIN', 'MANAGER', 'SUPERVISOR'), async (req, res) => {
  try {
    const { quantity, type } = req.body;
    const part = await SparePart.findOne({ where: { id: parseInt(req.params.id), deletedAt: null } });
    if (!part) return res.status(404).json({ error: 'Spare part not found.' });
    const delta = type === 'in' ? quantity : -quantity;
    const newStock = Math.max(0, part.currentStock + delta);
    await part.update({ currentStock: newStock, isLowStock: newStock <= part.minStock });
    const updated = await SparePart.findByPk(parseInt(req.params.id), {
      include: [{ model: Vessel, as: 'vessel' }],
    });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', authorize('ADMIN', 'MANAGER'), async (req, res) => {
  try {
    await SparePart.update({ deletedAt: new Date() }, { where: { id: parseInt(req.params.id) } });
    res.json({ message: 'Spare part soft-deleted.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
