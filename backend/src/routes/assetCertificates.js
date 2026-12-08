import express from 'express';
import { AssetCertificate, Asset, Op } from '../models/index.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { getCompanyFilter } from '../middleware/tenantScope.js';

const router = express.Router();
router.use(authenticate);

// GET / - List certificates
router.get('/', async (req, res) => {
  try {
    const companyFilter = getCompanyFilter(req);
    const where = { deletedAt: null, ...companyFilter };
    if (req.query.assetId) where.assetId = parseInt(req.query.assetId);
    if (req.query.status) where.status = req.query.status;
    if (req.query.certType) where.certType = req.query.certType;

    const certs = await AssetCertificate.findAll({
      where,
      include: [{ model: Asset, as: 'asset', attributes: ['id', 'name', 'assetCode'] }],
      order: [['expiryDate', 'ASC']],
    });
    res.json(certs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /expiring - Certificates expiring within N days
router.get('/expiring', async (req, res) => {
  try {
    const days = parseInt(req.query.days) || 30;
    const companyFilter = getCompanyFilter(req);
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + days);

    const certs = await AssetCertificate.findAll({
      where: {
        deletedAt: null,
        status: 'Active',
        expiryDate: {
          [Op.between]: [new Date(), futureDate],
        },
        ...companyFilter,
      },
      include: [{ model: Asset, as: 'asset', attributes: ['id', 'name', 'assetCode'] }],
      order: [['expiryDate', 'ASC']],
    });

    // Add daysUntilExpiry
    const result = certs.map(c => {
      const plain = c.toJSON();
      plain.daysUntilExpiry = Math.ceil((new Date(c.expiryDate) - new Date()) / (1000 * 60 * 60 * 24));
      return plain;
    });

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /:id - Get certificate detail
router.get('/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const companyFilter = getCompanyFilter(req);
    const cert = await AssetCertificate.findOne({
      where: { id, deletedAt: null, ...companyFilter },
      include: [{ model: Asset, as: 'asset' }],
    });
    if (!cert) return res.status(404).json({ error: 'Certificate not found.' });
    res.json(cert);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST / - Create certificate
router.post('/', authorize('SUPER_ADMIN', 'ADMIN', 'FLEET_MANAGER', 'MANAGER'), async (req, res) => {
  try {
    const data = { ...req.body };
    if (!data.companyId && req.companyId) data.companyId = req.companyId;
    const cert = await AssetCertificate.create(data);
    res.status(201).json(cert);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /:id - Update certificate
router.put('/:id', authorize('SUPER_ADMIN', 'ADMIN', 'FLEET_MANAGER', 'MANAGER'), async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const companyFilter = getCompanyFilter(req);
    await AssetCertificate.update(req.body, { where: { id, ...companyFilter } });
    const cert = await AssetCertificate.findByPk(id);
    res.json(cert);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /:id - Soft delete certificate
router.delete('/:id', authorize('SUPER_ADMIN', 'ADMIN', 'FLEET_MANAGER', 'MANAGER'), async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const companyFilter = getCompanyFilter(req);
    await AssetCertificate.update({ deletedAt: new Date() }, { where: { id, ...companyFilter } });
    res.json({ message: 'Certificate soft-deleted.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
