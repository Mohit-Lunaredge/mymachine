import express from 'express';
import { Notification } from '../models/index.js';
import { authenticate } from '../middleware/auth.js';
import { Op } from 'sequelize';

const router = express.Router();
router.use(authenticate);

router.get('/', async (req, res) => {
  try {
    const { unreadOnly } = req.query;
    const where = { [Op.or]: [{ userId: req.user.id }, { userId: null }] };
    if (unreadOnly === 'true') where.isRead = false;
    const notifications = await Notification.findAll({
      where,
      order: [['createdAt', 'DESC']],
      limit: 50,
    });
    res.json(notifications);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/read-all', async (req, res) => {
  try {
    await Notification.update(
      { isRead: true },
      { where: { [Op.or]: [{ userId: req.user.id }, { userId: null }] } }
    );
    res.json({ message: 'All marked as read.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id/read', async (req, res) => {
  try {
    await Notification.update(
      { isRead: true },
      { where: { id: parseInt(req.params.id), [Op.or]: [{ userId: req.user.id }, { userId: null }] } }
    );
    res.json({ message: 'Marked as read.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
