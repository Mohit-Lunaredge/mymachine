import express from 'express';
import bcrypt from 'bcryptjs';
import { User, Role, Vessel, Company, UserCompany } from '../models/index.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();
router.use(authenticate);

router.get('/roles', async (req, res) => {
  try {
    const roles = await Role.findAll({ order: [['name', 'ASC']] });
    res.json(roles);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/list', async (req, res) => {
  try {
    const users = await User.findAll({
      where: { deletedAt: null, isActive: true },
      attributes: ['id', 'name', 'email'],
      order: [['name', 'ASC']],
    });
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/', authorize('ADMIN', 'SUPER_ADMIN', 'MANAGER'), async (req, res) => {
  try {
    const users = await User.findAll({
      where: { deletedAt: null },
      include: [
        { model: Role, as: 'role' },
        { model: Vessel, as: 'vessel' },
        { model: Company, as: 'companies', through: { attributes: ['isDefault'] } },
      ],
      order: [['name', 'ASC']],
    });
    res.json(users.map((u) => {
      const plain = u.toJSON();
      delete plain.passwordHash;
      return plain;
    }));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', authorize('ADMIN', 'SUPER_ADMIN', 'MANAGER'), async (req, res) => {
  try {
    const user = await User.findOne({
      where: { id: parseInt(req.params.id), deletedAt: null },
      include: [
        { model: Role, as: 'role' },
        { model: Vessel, as: 'vessel' },
        { model: Company, as: 'companies', through: { attributes: ['isDefault'] } },
      ],
    });
    if (!user) return res.status(404).json({ error: 'User not found.' });
    const plain = user.toJSON();
    delete plain.passwordHash;
    res.json(plain);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', authorize('ADMIN'), async (req, res) => {
  try {
    const { password, companyIds, ...data } = req.body;
    const hash = await bcrypt.hash(password || 'changeme', 10);
    if (companyIds?.length && !data.companyId) data.companyId = companyIds[0];
    const user = await User.create({ ...data, passwordHash: hash });

    if (companyIds?.length) {
      await UserCompany.bulkCreate(companyIds.map((cid, i) => ({
        userId: user.id, companyId: cid, isDefault: i === 0,
      })));
    }

    const full = await User.findByPk(user.id, {
      include: [
        { model: Role, as: 'role' },
        { model: Vessel, as: 'vessel' },
        { model: Company, as: 'companies', through: { attributes: ['isDefault'] } },
      ],
    });
    const plain = full.toJSON();
    delete plain.passwordHash;
    res.status(201).json(plain);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', authorize('ADMIN', 'SUPER_ADMIN'), async (req, res) => {
  try {
    const userId = parseInt(req.params.id);
    const { password, companyIds, ...data } = req.body;
    const updateData = { ...data };
    if (password) updateData.passwordHash = await bcrypt.hash(password, 10);
    if (companyIds?.length && !updateData.companyId) updateData.companyId = companyIds[0];
    await User.update(updateData, { where: { id: userId } });

    if (companyIds) {
      await UserCompany.destroy({ where: { userId } });
      if (companyIds.length) {
        await UserCompany.bulkCreate(companyIds.map((cid, i) => ({
          userId, companyId: cid, isDefault: i === 0,
        })));
      }
    }

    const user = await User.findByPk(userId, {
      include: [
        { model: Role, as: 'role' },
        { model: Vessel, as: 'vessel' },
        { model: Company, as: 'companies', through: { attributes: ['isDefault'] } },
      ],
    });
    const plain = user.toJSON();
    delete plain.passwordHash;
    res.json(plain);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', authorize('ADMIN', 'SUPER_ADMIN'), async (req, res) => {
  try {
    await User.update({ deletedAt: new Date(), isActive: false }, { where: { id: parseInt(req.params.id) } });
    res.json({ message: 'User deactivated.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
