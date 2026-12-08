import express from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import { Asset, Company, EquipmentSubType, EquipmentType, EquipmentCategory, Component, AssetCertificate, AssetAllocation, Project, Op, User, OperatorAssignment } from '../models/index.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { getCompanyFilter } from '../middleware/tenantScope.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, '../../uploads')),
  filename: (req, file, cb) => cb(null, `asset-${Date.now()}-${file.originalname}`),
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 }, fileFilter: (req, file, cb) => {
  const allowed = /jpeg|jpg|png|gif|webp/;
  cb(null, allowed.test(path.extname(file.originalname).toLowerCase()));
}});

const router = express.Router();
router.use(authenticate);

// GET / - List assets with filters
router.get('/', async (req, res) => {
  try {
    const companyFilter = getCompanyFilter(req);
    const where = { deletedAt: null, ...companyFilter };

    if (req.query.status) where.status = req.query.status;
    if (req.query.companyId && !companyFilter.companyId) where.companyId = parseInt(req.query.companyId);

    // Filter by classification hierarchy
    let subtypeIds = null;
    if (req.query.subtypeId) {
      where.equipmentSubTypeId = parseInt(req.query.subtypeId);
    } else if (req.query.typeId) {
      const subTypes = await EquipmentSubType.findAll({
        where: { equipmentTypeId: parseInt(req.query.typeId), deletedAt: null },
        attributes: ['id'],
      });
      where.equipmentSubTypeId = { [Op.in]: subTypes.map(s => s.id) };
    } else if (req.query.categoryId) {
      const types = await EquipmentType.findAll({
        where: { categoryId: parseInt(req.query.categoryId), deletedAt: null },
        attributes: ['id'],
      });
      const subTypes = await EquipmentSubType.findAll({
        where: { equipmentTypeId: { [Op.in]: types.map(t => t.id) }, deletedAt: null },
        attributes: ['id'],
      });
      where.equipmentSubTypeId = { [Op.in]: subTypes.map(s => s.id) };
    }

    const assets = await Asset.findAll({
      where,
      include: [
        { model: Company, as: 'company', attributes: ['id', 'name', 'code'] },
        {
          model: EquipmentSubType, as: 'equipmentSubType', attributes: ['id', 'code', 'name'],
          include: [{
            model: EquipmentType, as: 'equipmentType', attributes: ['id', 'code', 'name'],
            include: [{ model: EquipmentCategory, as: 'category', attributes: ['id', 'code', 'name'] }],
          }],
        },
        { model: User, as: 'responsiblePerson', attributes: ['id', 'name', 'email'] },
      ],
      order: [['name', 'ASC']],
    });
    res.json(assets);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /:id - Asset detail with components, certificates, allocations
router.get('/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const companyFilter = getCompanyFilter(req);
    const where = { id, deletedAt: null, ...companyFilter };

    const asset = await Asset.findOne({
      where,
      include: [
        { model: Company, as: 'company', attributes: ['id', 'name', 'code'] },
        {
          model: EquipmentSubType, as: 'equipmentSubType',
          include: [{
            model: EquipmentType, as: 'equipmentType',
            include: [{ model: EquipmentCategory, as: 'category' }],
          }],
        },
        { model: User, as: 'responsiblePerson', attributes: ['id', 'name', 'email'] },
        { model: Component, as: 'components', where: { deletedAt: null }, required: false },
        { model: AssetCertificate, as: 'certificates', where: { deletedAt: null }, required: false },
        {
          model: AssetAllocation, as: 'allocations',
          include: [{ model: Project, as: 'project', attributes: ['id', 'name', 'code'] }],
          required: false,
        },
        {
          model: OperatorAssignment,
          where: { status: 'active' },
          include: [{ model: User, as: 'user', attributes: ['id', 'name', 'email'] }],
          required: false,
        },
      ],
    });

    if (!asset) return res.status(404).json({ error: 'Asset not found.' });
    res.json(asset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST / - Create asset
router.post('/', authorize('SUPER_ADMIN', 'ADMIN', 'FLEET_MANAGER', 'MANAGER'), async (req, res) => {
  try {
    const data = { ...req.body };
    if (!data.companyId && req.companyId) data.companyId = req.companyId;
    const asset = await Asset.create(data);
    res.status(201).json(asset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /:id - Update asset
router.put('/:id', authorize('SUPER_ADMIN', 'ADMIN', 'FLEET_MANAGER', 'MANAGER'), async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const companyFilter = getCompanyFilter(req);
    await Asset.update(req.body, { where: { id, ...companyFilter } });
    const asset = await Asset.findByPk(id);
    res.json(asset);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /:id - Soft delete asset
router.delete('/:id', authorize('SUPER_ADMIN', 'ADMIN', 'FLEET_MANAGER', 'MANAGER'), async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const companyFilter = getCompanyFilter(req);
    await Asset.update({ deletedAt: new Date(), status: 'Decommissioned' }, { where: { id, ...companyFilter } });
    res.json({ message: 'Asset soft-deleted.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /:id/components - Get component tree for an asset
router.get('/:id/components', async (req, res) => {
  try {
    const assetId = parseInt(req.params.id);
    const components = await Component.findAll({
      where: { assetId, deletedAt: null },
      include: [
        { model: Component, as: 'children', where: { deletedAt: null }, required: false },
      ],
      order: [['name', 'ASC']],
    });
    res.json(components);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /upload - Upload asset image
router.post('/upload', upload.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No image uploaded' });
  const imageUrl = `/uploads/${req.file.filename}`;
  res.json({ url: imageUrl });
});

// PUT /:id/operators - Sync operator assignments for an asset
router.put('/:id/operators', authorize('SUPER_ADMIN', 'ADMIN', 'FLEET_MANAGER', 'MANAGER'), async (req, res) => {
  try {
    const assetId = parseInt(req.params.id);
    const { operators = [] } = req.body; // [{ userId, shiftType }]
    // Remove existing active assignments
    await OperatorAssignment.destroy({ where: { assetId, status: 'active' } });
    // Create new ones
    const created = [];
    for (const op of operators) {
      if (!op.userId) continue;
      const assignment = await OperatorAssignment.create({
        assetId,
        userId: op.userId,
        shiftType: op.shiftType || 'day',
        assignedFrom: new Date(),
        status: 'active',
      });
      created.push(assignment);
    }
    res.json(created);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
