import express from 'express';
import { EquipmentCategory, EquipmentType, EquipmentSubType, Asset } from '../models/index.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { getCompanyFilter } from '../middleware/tenantScope.js';

const router = express.Router();
router.use(authenticate);

// ============ CATEGORIES ============

router.get('/categories', async (req, res) => {
  try {
    const filter = getCompanyFilter(req);
    const where = { deletedAt: null };
    // Categories can be global (companyId null) or company-specific
    if (filter.companyId) {
      where[Symbol.for('or')] = undefined; // We'll use Op.or
    }
    const categories = await EquipmentCategory.findAll({
      where: { deletedAt: null },
      order: [['sortOrder', 'ASC'], ['name', 'ASC']],
    });
    res.json(categories);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/categories', authorize('SUPER_ADMIN', 'ADMIN'), async (req, res) => {
  try {
    const data = { ...req.body };
    if (req.companyId) data.companyId = req.companyId;
    const category = await EquipmentCategory.create(data);
    res.status(201).json(category);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/categories/:id', authorize('SUPER_ADMIN', 'ADMIN'), async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await EquipmentCategory.update(req.body, { where: { id } });
    const category = await EquipmentCategory.findByPk(id);
    res.json(category);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/categories/:id', authorize('SUPER_ADMIN', 'ADMIN'), async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await EquipmentCategory.update({ deletedAt: new Date() }, { where: { id } });
    res.json({ message: 'Category soft-deleted.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============ TYPES ============

router.get('/types', async (req, res) => {
  try {
    const where = { deletedAt: null };
    if (req.query.categoryId) where.categoryId = parseInt(req.query.categoryId);
    const types = await EquipmentType.findAll({
      where,
      include: [{ model: EquipmentCategory, as: 'category', attributes: ['id', 'code', 'name'] }],
      order: [['name', 'ASC']],
    });
    res.json(types);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/types', authorize('SUPER_ADMIN', 'ADMIN'), async (req, res) => {
  try {
    const eType = await EquipmentType.create(req.body);
    res.status(201).json(eType);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/types/:id', authorize('SUPER_ADMIN', 'ADMIN'), async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await EquipmentType.update(req.body, { where: { id } });
    const eType = await EquipmentType.findByPk(id);
    res.json(eType);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/types/:id', authorize('SUPER_ADMIN', 'ADMIN'), async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await EquipmentType.update({ deletedAt: new Date() }, { where: { id } });
    res.json({ message: 'Type soft-deleted.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============ SUBTYPES ============

router.get('/subtypes', async (req, res) => {
  try {
    const where = { deletedAt: null };
    if (req.query.equipmentTypeId) where.equipmentTypeId = parseInt(req.query.equipmentTypeId);
    const subtypes = await EquipmentSubType.findAll({
      where,
      include: [{ model: EquipmentType, as: 'equipmentType', attributes: ['id', 'code', 'name'] }],
      order: [['name', 'ASC']],
    });
    res.json(subtypes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/subtypes', authorize('SUPER_ADMIN', 'ADMIN'), async (req, res) => {
  try {
    const subType = await EquipmentSubType.create(req.body);
    res.status(201).json(subType);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/subtypes/:id', authorize('SUPER_ADMIN', 'ADMIN'), async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await EquipmentSubType.update(req.body, { where: { id } });
    const subType = await EquipmentSubType.findByPk(id);
    res.json(subType);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/subtypes/:id', authorize('SUPER_ADMIN', 'ADMIN'), async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await EquipmentSubType.update({ deletedAt: new Date() }, { where: { id } });
    res.json({ message: 'SubType soft-deleted.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============ HIERARCHY (Full tree) ============

router.get('/hierarchy', async (req, res) => {
  try {
    const categories = await EquipmentCategory.findAll({
      where: { deletedAt: null },
      include: [{
        model: EquipmentType,
        as: 'types',
        where: { deletedAt: null },
        required: false,
        include: [{
          model: EquipmentSubType,
          as: 'subTypes',
          where: { deletedAt: null },
          required: false,
        }],
      }],
      order: [
        ['sortOrder', 'ASC'],
        ['name', 'ASC'],
        [{ model: EquipmentType, as: 'types' }, 'name', 'ASC'],
        [{ model: EquipmentType, as: 'types' }, { model: EquipmentSubType, as: 'subTypes' }, 'name', 'ASC'],
      ],
    });
    res.json(categories);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
