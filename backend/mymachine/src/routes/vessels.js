import express from 'express';
import { Vessel, VesselType, Department, VesselCertificate, Component, User } from '../models/index.js';
import { authenticate, authorize } from '../middleware/auth.js';
import sequelize from '../config/database.js';
import { fn, col, literal } from 'sequelize';

const router = express.Router();
router.use(authenticate);

router.get('/', async (req, res) => {
  try {
    const vessels = await Vessel.findAll({
      where: { deletedAt: null },
      include: [
        { model: VesselType, as: 'vesselType', attributes: ['id', 'code', 'name'] },
        { model: User, as: 'responsiblePerson', attributes: ['id', 'name', 'email'] },
      ],
      order: [['name', 'ASC']],
    });
    // Add counts
    const result = [];
    for (const v of vessels) {
      const plain = v.toJSON();
      plain._count = {
        departments: await Department.count({ where: { vesselId: v.id } }),
        components: await Component.count({ where: { vesselId: v.id } }),
      };
      result.push(plain);
    }
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const vessel = await Vessel.findOne({
      where: { id: parseInt(req.params.id), deletedAt: null },
      include: [
        { model: VesselType, as: 'vesselType' },
        { model: User, as: 'responsiblePerson', attributes: ['id', 'name', 'email'] },
        { model: Department, as: 'departments' },
        { model: VesselCertificate, as: 'vesselCertificates' },
      ],
    });
    if (!vessel) return res.status(404).json({ error: 'Vessel not found.' });
    const plain = vessel.toJSON();
    plain._count = { components: await Component.count({ where: { vesselId: vessel.id } }) };
    res.json(plain);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', authorize('ADMIN', 'MANAGER'), async (req, res) => {
  try {
    const vessel = await Vessel.create({ ...req.body, deletedAt: null });
    res.status(201).json(vessel);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', authorize('ADMIN', 'MANAGER'), async (req, res) => {
  try {
    await Vessel.update(req.body, { where: { id: parseInt(req.params.id) } });
    const vessel = await Vessel.findByPk(parseInt(req.params.id));
    res.json(vessel);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', authorize('ADMIN', 'MANAGER'), async (req, res) => {
  try {
    await Vessel.update({ deletedAt: new Date(), status: 'Inactive' }, { where: { id: parseInt(req.params.id) } });
    res.json({ message: 'Vessel soft-deleted.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
