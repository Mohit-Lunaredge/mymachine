import express from 'express';
import { GPSData, Asset, IoTDevice, Op } from '../models/index.js';
import { authenticate } from '../middleware/auth.js';
import { getCompanyFilter } from '../middleware/tenantScope.js';
import sequelize from '../config/database.js';

const router = express.Router();
router.use(authenticate);

// POST / - Batch ingest GPS data
router.post('/', async (req, res) => {
  try {
    const records = Array.isArray(req.body) ? req.body : [req.body];
    const created = await GPSData.bulkCreate(records, { validate: true });
    res.status(201).json({ count: created.length, records: created });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /latest - Latest position per asset
router.get('/latest', async (req, res) => {
  try {
    const companyFilter = getCompanyFilter(req);

    // Get assets the user can access
    const assetWhere = { deletedAt: null, ...companyFilter };
    const assets = await Asset.findAll({ where: assetWhere, attributes: ['id', 'name', 'assetCode'] });
    const assetIds = assets.map(a => a.id);

    if (assetIds.length === 0) return res.json([]);

    // For each asset, get the latest GPS record
    const results = [];
    for (const asset of assets) {
      const latest = await GPSData.findOne({
        where: { assetId: asset.id },
        order: [['recordedAt', 'DESC']],
        include: [{ model: IoTDevice, as: 'iotDevice', attributes: ['id', 'deviceSerial', 'deviceType'] }],
      });
      if (latest) {
        const pos = latest.toJSON();
        results.push({
          asset: asset.toJSON(),
          assetId: asset.id,
          assetName: asset.name,
          assetCode: asset.assetCode,
          latitude: pos.latitude,
          longitude: pos.longitude,
          speed: pos.speed,
          heading: pos.heading,
          altitude: pos.altitude,
          timestamp: pos.recordedAt,
          iotDevice: pos.iotDevice,
        });
      }
    }

    res.json(results);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /:assetId/history - Track history with date range
router.get('/:assetId/history', async (req, res) => {
  try {
    const assetId = parseInt(req.params.assetId);
    const where = { assetId };

    if (req.query.startDate || req.query.endDate) {
      where.recordedAt = {};
      if (req.query.startDate) where.recordedAt[Op.gte] = new Date(req.query.startDate);
      if (req.query.endDate) where.recordedAt[Op.lte] = new Date(req.query.endDate);
    }

    const limit = parseInt(req.query.limit) || 1000;
    const offset = parseInt(req.query.offset) || 0;

    const records = await GPSData.findAndCountAll({
      where,
      order: [['recordedAt', 'DESC']],
      limit,
      offset,
      include: [{ model: IoTDevice, as: 'iotDevice', attributes: ['id', 'deviceSerial'] }],
    });

    res.json({
      total: records.count,
      limit,
      offset,
      data: records.rows,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
