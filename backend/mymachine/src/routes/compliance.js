import express from 'express';
import { ComplianceChecklist, ComplianceChecklistItem, ComplianceRecord, Asset, User, Company, Op } from '../models/index.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { getCompanyFilter } from '../middleware/tenantScope.js';

const router = express.Router();
router.use(authenticate);

// ============ CHECKLISTS ============

// GET /checklists - List checklists
router.get('/checklists', async (req, res) => {
  try {
    const companyFilter = getCompanyFilter(req);
    const where = { deletedAt: null, ...companyFilter };
    if (req.query.frequency) where.frequency = req.query.frequency;
    if (req.query.isActive !== undefined) where.isActive = req.query.isActive === 'true';

    const checklists = await ComplianceChecklist.findAll({
      where,
      include: [
        { model: Company, as: 'company', attributes: ['id', 'name', 'code'] },
        { model: ComplianceChecklistItem, as: 'items', where: { deletedAt: null }, required: false },
      ],
      order: [['name', 'ASC']],
    });
    res.json(checklists);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /checklists - Create checklist with items
router.post('/checklists', authorize('SUPER_ADMIN', 'ADMIN', 'FLEET_MANAGER', 'MANAGER'), async (req, res) => {
  try {
    const { items, ...checklistData } = req.body;
    if (!checklistData.companyId && req.companyId) checklistData.companyId = req.companyId;

    const checklist = await ComplianceChecklist.create(checklistData);

    if (items && Array.isArray(items)) {
      for (const item of items) {
        await ComplianceChecklistItem.create({ ...item, checklistId: checklist.id });
      }
    }

    const result = await ComplianceChecklist.findByPk(checklist.id, {
      include: [{ model: ComplianceChecklistItem, as: 'items' }],
    });

    res.status(201).json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /checklists/:id - Update checklist
router.put('/checklists/:id', authorize('SUPER_ADMIN', 'ADMIN', 'FLEET_MANAGER', 'MANAGER'), async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const companyFilter = getCompanyFilter(req);
    const { items, ...checklistData } = req.body;

    await ComplianceChecklist.update(checklistData, { where: { id, ...companyFilter } });

    // Replace items if provided
    if (items && Array.isArray(items)) {
      await ComplianceChecklistItem.update({ deletedAt: new Date() }, { where: { checklistId: id } });
      for (const item of items) {
        await ComplianceChecklistItem.create({ ...item, checklistId: id, deletedAt: null });
      }
    }

    const result = await ComplianceChecklist.findByPk(id, {
      include: [{ model: ComplianceChecklistItem, as: 'items', where: { deletedAt: null }, required: false }],
    });

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /checklists/:id - Soft delete checklist
router.delete('/checklists/:id', authorize('SUPER_ADMIN', 'ADMIN', 'FLEET_MANAGER', 'MANAGER'), async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const companyFilter = getCompanyFilter(req);
    await ComplianceChecklist.update({ deletedAt: new Date(), isActive: false }, { where: { id, ...companyFilter } });
    res.json({ message: 'Checklist soft-deleted.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============ RECORDS ============

// GET /records - List compliance records
router.get('/records', async (req, res) => {
  try {
    const where = { deletedAt: null };
    if (req.query.assetId) where.assetId = parseInt(req.query.assetId);
    if (req.query.checklistId) where.checklistId = parseInt(req.query.checklistId);
    if (req.query.status) where.status = req.query.status;

    const records = await ComplianceRecord.findAll({
      where,
      include: [
        { model: Asset, as: 'asset', attributes: ['id', 'name', 'assetCode'] },
        { model: ComplianceChecklist, as: 'checklist', attributes: ['id', 'name', 'frequency'] },
        { model: User, as: 'completedBy', attributes: ['id', 'name', 'email'] },
      ],
      order: [['completedAt', 'DESC']],
    });
    res.json(records);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /records - Create compliance record
router.post('/records', async (req, res) => {
  try {
    const data = { ...req.body };
    if (!data.completedById) data.completedById = req.user.id;
    if (!data.completedAt) data.completedAt = new Date();
    const record = await ComplianceRecord.create(data);
    res.status(201).json(record);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ============ SUMMARY ============

// GET /summary - Compliance status overview
router.get('/summary', async (req, res) => {
  try {
    const companyFilter = getCompanyFilter(req);

    // Get all active checklists for the company
    const checklists = await ComplianceChecklist.findAll({
      where: { deletedAt: null, isActive: true, ...companyFilter },
      attributes: ['id', 'name', 'frequency'],
    });

    // Get assets
    const assetWhere = { deletedAt: null, status: 'Active', ...companyFilter };
    const assets = await Asset.findAll({ where: assetWhere, attributes: ['id', 'name', 'assetCode'] });

    // Get latest compliance records
    const records = await ComplianceRecord.findAll({
      where: { deletedAt: null },
      order: [['completedAt', 'DESC']],
    });

    // Build summary
    const summary = {
      totalChecklists: checklists.length,
      totalAssets: assets.length,
      compliant: 0,
      nonCompliant: 0,
      partial: 0,
      overdue: 0,
      byChecklist: [],
    };

    for (const checklist of checklists) {
      const checklistRecords = records.filter(r => r.checklistId === checklist.id);
      const latestByAsset = {};
      for (const r of checklistRecords) {
        if (!latestByAsset[r.assetId]) latestByAsset[r.assetId] = r;
      }

      let compliant = 0;
      let nonCompliant = 0;
      let partial = 0;

      for (const assetId of Object.keys(latestByAsset)) {
        const status = latestByAsset[assetId].status;
        if (status === 'compliant') compliant++;
        else if (status === 'non_compliant') nonCompliant++;
        else partial++;
      }

      summary.compliant += compliant;
      summary.nonCompliant += nonCompliant;
      summary.partial += partial;

      summary.byChecklist.push({
        checklistId: checklist.id,
        checklistName: checklist.name,
        frequency: checklist.frequency,
        compliant,
        nonCompliant,
        partial,
        assetsChecked: Object.keys(latestByAsset).length,
        totalAssets: assets.length,
      });
    }

    res.json(summary);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
