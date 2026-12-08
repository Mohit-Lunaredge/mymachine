import express from 'express';
import { IoTDevice, Asset, Company } from '../models/index.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { getCompanyFilter } from '../middleware/tenantScope.js';

const router = express.Router();
router.use(authenticate);

// GET / - List IoT devices
router.get('/', async (req, res) => {
  try {
    const companyFilter = getCompanyFilter(req);
    const where = { deletedAt: null, ...companyFilter };
    if (req.query.assetId) where.assetId = parseInt(req.query.assetId);
    if (req.query.status) where.status = req.query.status;

    const devices = await IoTDevice.findAll({
      where,
      include: [
        { model: Asset, as: 'asset', attributes: ['id', 'name', 'assetCode'] },
        { model: Company, as: 'company', attributes: ['id', 'name', 'code'] },
      ],
      order: [['createdAt', 'DESC']],
    });
    res.json(devices);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /:id - Get device detail
router.get('/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const companyFilter = getCompanyFilter(req);
    const device = await IoTDevice.findOne({
      where: { id, deletedAt: null, ...companyFilter },
      include: [
        { model: Asset, as: 'asset' },
        { model: Company, as: 'company' },
      ],
    });
    if (!device) return res.status(404).json({ error: 'IoT Device not found.' });
    res.json(device);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST / - Create device
router.post('/', authorize('SUPER_ADMIN', 'ADMIN', 'FLEET_MANAGER', 'MANAGER'), async (req, res) => {
  try {
    const data = { ...req.body };
    if (!data.companyId && req.companyId) data.companyId = req.companyId;
    const device = await IoTDevice.create(data);
    res.status(201).json(device);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /:id - Update device
router.put('/:id', authorize('SUPER_ADMIN', 'ADMIN', 'FLEET_MANAGER', 'MANAGER'), async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const companyFilter = getCompanyFilter(req);
    await IoTDevice.update(req.body, { where: { id, ...companyFilter } });
    const device = await IoTDevice.findByPk(id);
    res.json(device);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /:id - Soft delete device
router.delete('/:id', authorize('SUPER_ADMIN', 'ADMIN', 'FLEET_MANAGER', 'MANAGER'), async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const companyFilter = getCompanyFilter(req);
    await IoTDevice.update({ deletedAt: new Date(), status: 'Inactive' }, { where: { id, ...companyFilter } });
    res.json({ message: 'IoT Device soft-deleted.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
