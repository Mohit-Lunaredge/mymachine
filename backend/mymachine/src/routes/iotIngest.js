import express from 'express';
import { IoTReading, IoTDevice, Asset, Op } from '../models/index.js';
import { authenticate } from '../middleware/auth.js';
import { getCompanyFilter } from '../middleware/tenantScope.js';

const router = express.Router();

/**
 * POST /api/iot/ingest   — OPEN endpoint (no auth), for IoT devices.
 *
 * Body (exactly the device format):
 *   { "connectionId": 1, "timestamp": "2026-09-24T06:57:41.000Z", "data": "" }
 *
 * `data` may be a raw string or a JSON object; both are stored. When
 * connectionId matches an IoTDevice.id, the reading is linked to that device
 * and company, and the device heartbeat is updated.
 */
router.post('/ingest', async (req, res) => {
  try {
    const { connectionId, timestamp, data } = req.body || {};

    if (connectionId === undefined || connectionId === null || connectionId === '') {
      return res.status(400).json({ error: 'connectionId is required' });
    }
    const cid = parseInt(connectionId);
    if (Number.isNaN(cid)) {
      return res.status(400).json({ error: 'connectionId must be a number' });
    }

    // Keep the raw payload verbatim, and parse it too when it is JSON.
    let rawData;
    let dataJson = null;
    if (typeof data === 'string') {
      rawData = data;
      try { dataJson = data.trim() ? JSON.parse(data) : null; } catch { dataJson = null; }
    } else if (data === undefined || data === null) {
      rawData = '';
    } else {
      rawData = JSON.stringify(data);
      dataJson = data;
    }

    // Best-effort: link to a registered device by connectionId == IoTDevice.id.
    let iotDeviceId = null;
    let companyId = null;
    const device = await IoTDevice.findByPk(cid);
    if (device) {
      iotDeviceId = device.id;
      companyId = device.companyId;
      await device.update({ lastHeartbeat: new Date() });
    }

    const reading = await IoTReading.create({
      connectionId: cid,
      iotDeviceId,
      companyId,
      timestamp: timestamp ? new Date(timestamp) : null,
      data: rawData,
      dataJson,
      receivedAt: new Date(),
    });

    return res.status(201).json({
      status: 'ok',
      id: reading.id,
      connectionId: reading.connectionId,
      linkedDeviceId: iotDeviceId,
      receivedAt: reading.receivedAt,
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/iot/readings  — authenticated (dashboard/API consumers).
 * Query: ?connectionId=1&limit=100&since=2026-09-24T00:00:00Z
 */
router.get('/readings', authenticate, async (req, res) => {
  try {
    const companyFilter = getCompanyFilter(req);
    const where = { ...companyFilter };
    if (req.query.connectionId) where.connectionId = parseInt(req.query.connectionId);
    if (req.query.since) where.receivedAt = { [Op.gte]: new Date(req.query.since) };

    const limit = Math.min(parseInt(req.query.limit) || 100, 1000);
    const readings = await IoTReading.findAll({
      where,
      include: [{ model: IoTDevice, as: 'device', attributes: ['id', 'deviceSerial', 'assetId'], required: false,
        include: [{ model: Asset, as: 'asset', attributes: ['id', 'name', 'assetCode'] }] }],
      order: [['receivedAt', 'DESC']],
      limit,
    });
    return res.json(readings);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/iot/readings/latest?connectionId=1 — most recent reading for a connection.
 */
router.get('/readings/latest', authenticate, async (req, res) => {
  try {
    const companyFilter = getCompanyFilter(req);
    const where = { ...companyFilter };
    if (req.query.connectionId) where.connectionId = parseInt(req.query.connectionId);

    const reading = await IoTReading.findOne({ where, order: [['receivedAt', 'DESC']] });
    if (!reading) return res.status(404).json({ error: 'No readings found.' });
    return res.json(reading);
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

export default router;
