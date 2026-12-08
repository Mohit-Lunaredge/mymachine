import express from 'express';
import { Permission, RolePermission } from '../models/index.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();
router.use(authenticate);
router.use(authorize('ADMIN', 'SUPER_ADMIN'));

router.get('/', async (req, res) => {
  try {
    const permissions = await Permission.findAll({ where: { deletedAt: null }, order: [['module', 'ASC']] });
    res.json(permissions);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/roles/:roleId', async (req, res) => {
  try {
    const rolePerms = await RolePermission.findAll({
      where: { roleId: parseInt(req.params.roleId) },
      include: [{ model: Permission, as: 'permission' }],
    });
    res.json(rolePerms);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
