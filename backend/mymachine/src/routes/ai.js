/**
 * AI Predictive Maintenance - API Placeholder
 */
import express from 'express';
import { Component, AiSensorData, MachineHealthData } from '../models/index.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();
router.use(authenticate);

router.get('/predictions', async (req, res) => {
  try {
    const { componentId, vesselId } = req.query;
    const where = { deletedAt: null };
    if (componentId) where.id = parseInt(componentId);
    if (vesselId) where.vesselId = parseInt(vesselId);
    const components = await Component.findAll({
      where,
      attributes: ['id', 'name', 'code', 'healthScore', 'runningHours'],
      limit: 50,
    });
    const predictions = components.map((c) => ({
      componentId: c.id,
      componentName: c.name,
      componentCode: c.code,
      healthScore: c.healthScore ?? 85 - Math.random() * 20,
      runningHours: c.runningHours,
      predictedFailureRisk: 'Low',
      recommendation: 'Continue routine maintenance',
    }));
    res.json({ predictions });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/sensor-data', async (req, res) => {
  try {
    const data = await AiSensorData.findAll({ limit: 100, order: [['recordedAt', 'DESC']] });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/machine-health', async (req, res) => {
  try {
    const { componentId } = req.query;
    const where = componentId ? { componentId: parseInt(componentId) } : {};
    const data = await MachineHealthData.findAll({ where, limit: 50, order: [['recordedAt', 'DESC']] });
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
