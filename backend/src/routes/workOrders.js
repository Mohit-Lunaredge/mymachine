import express from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  WorkOrder, Vessel, Component, MaintenanceJob, MaintenanceSchedule,
  User, WorkOrderAttachment, WorkOrderTask, SparePartUsage, SparePart,
  MaintenanceHistory, sequelize,
} from '../models/index.js';
import { authenticate, authorize } from '../middleware/auth.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, '../../uploads')),
  filename: (req, file, cb) => cb(null, `wo-${Date.now()}-${file.originalname}`),
});
const upload = multer({ storage });

router.use(authenticate);

router.get('/', async (req, res) => {
  try {
    const { vesselId, status, componentId } = req.query;
    const where = { deletedAt: null };
    if (vesselId) where.vesselId = parseInt(vesselId);
    if (status) where.status = status;
    if (componentId) where.componentId = parseInt(componentId);
    const orders = await WorkOrder.findAll({
      where,
      include: [
        { model: Vessel, as: 'vessel', attributes: ['id', 'name'] },
        { model: Component, as: 'component', attributes: ['id', 'name'] },
        { model: MaintenanceJob, as: 'maintenanceJob', attributes: ['id', 'name'] },
        { model: User, as: 'assignedTo', attributes: ['id', 'name', 'email'] },
        { model: WorkOrderAttachment, as: 'attachments' },
      ],
      order: [['createdAt', 'DESC']],
    });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const wo = await WorkOrder.findOne({
      where: { id: parseInt(req.params.id), deletedAt: null },
      include: [
        { model: Vessel, as: 'vessel' },
        { model: Component, as: 'component' },
        { model: MaintenanceJob, as: 'maintenanceJob' },
        { model: MaintenanceSchedule, as: 'maintenanceSchedule' },
        { model: User, as: 'assignedTo' },
        { model: WorkOrderAttachment, as: 'attachments' },
        { model: SparePartUsage, as: 'sparePartUsages', include: [{ model: SparePart, as: 'sparePart' }] },
      ],
    });
    if (!wo) return res.status(404).json({ error: 'Work order not found.' });
    res.json(wo);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

async function generateWoNumber() {
  const last = await WorkOrder.findOne({ order: [['id', 'DESC']], attributes: ['woNumber'] });
  const num = last ? parseInt(last.woNumber.replace('WO-', '')) + 1 : 1;
  return `WO-${String(num).padStart(6, '0')}`;
}

router.post('/', authorize('ADMIN', 'MANAGER', 'SUPERVISOR'), async (req, res) => {
  try {
    const woNumber = await generateWoNumber();
    const data = { ...req.body, woNumber };
    if (data.scheduledDate) data.scheduledDate = new Date(data.scheduledDate);
    const wo = await WorkOrder.create(data);
    const full = await WorkOrder.findByPk(wo.id, {
      include: [
        { model: Vessel, as: 'vessel' },
        { model: Component, as: 'component' },
        { model: MaintenanceJob, as: 'maintenanceJob' },
        { model: User, as: 'assignedTo' },
      ],
    });
    res.status(201).json(full);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', authorize('ADMIN', 'MANAGER', 'SUPERVISOR'), async (req, res) => {
  try {
    const data = { ...req.body };
    if (data.scheduledDate) data.scheduledDate = new Date(data.scheduledDate);
    await WorkOrder.update(data, { where: { id: parseInt(req.params.id) } });
    const wo = await WorkOrder.findByPk(parseInt(req.params.id), {
      include: [
        { model: Vessel, as: 'vessel' },
        { model: Component, as: 'component' },
        { model: MaintenanceJob, as: 'maintenanceJob' },
        { model: User, as: 'assignedTo' },
      ],
    });
    res.json(wo);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/:id/complete', authorize('ADMIN', 'SUPER_ADMIN', 'MANAGER', 'FLEET_MANAGER', 'CHIEF_ENGINEER', 'SUPERVISOR', 'DECK_OFFICER', 'ELECTRICIAN', 'TECHNICIAN', 'WORKER'), async (req, res) => {
  try {
    const { completionReport, maintenanceNotes, runningHoursAtCompletion, sparePartUsages } = req.body;
    const wo = await WorkOrder.findOne({
      where: { id: parseInt(req.params.id), deletedAt: null },
      include: [{ model: Component, as: 'component' }, { model: MaintenanceSchedule, as: 'maintenanceSchedule' }],
    });
    if (!wo) return res.status(404).json({ error: 'Work order not found.' });

    const t = await sequelize.transaction();
    try {
      await wo.update({
        status: 'Completed',
        completedAt: new Date(),
        completionReport,
        maintenanceNotes,
        runningHoursAtCompletion: runningHoursAtCompletion ? parseFloat(runningHoursAtCompletion) : null,
      }, { transaction: t });

      if (wo.componentId) {
        await MaintenanceHistory.create({
          componentId: wo.componentId,
          workOrderId: wo.id,
          performedById: req.user.id,
          performedAt: new Date(),
          runningHours: runningHoursAtCompletion ? parseFloat(runningHoursAtCompletion) : null,
          remarks: maintenanceNotes || completionReport,
          jobOutcome: 'Success',
        }, { transaction: t });
      }

      if (wo.maintenanceScheduleId) {
        await MaintenanceSchedule.update({
          lastDoneAt: new Date(),
          lastDoneHours: runningHoursAtCompletion ? parseFloat(runningHoursAtCompletion) : null,
          isOverdue: false,
        }, { where: { id: wo.maintenanceScheduleId }, transaction: t });
      }

      if (Array.isArray(sparePartUsages) && sparePartUsages.length > 0) {
        for (const { sparePartId, quantity } of sparePartUsages) {
          const sp = await SparePart.findByPk(sparePartId, { transaction: t });
          if (sp) {
            await SparePartUsage.create({ sparePartId, workOrderId: wo.id, quantity }, { transaction: t });
            const newStock = sp.currentStock - quantity;
            await sp.update({ currentStock: newStock, isLowStock: newStock <= sp.minStock }, { transaction: t });
          }
        }
      }

      await t.commit();
    } catch (txErr) {
      await t.rollback();
      throw txErr;
    }

    const updated = await WorkOrder.findByPk(wo.id, {
      include: [{ model: Vessel, as: 'vessel' }, { model: Component, as: 'component' }, { model: MaintenanceJob, as: 'maintenanceJob' }],
    });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/:id/attachments', upload.array('files', 10), async (req, res) => {
  try {
    const woId = parseInt(req.params.id);
    const files = req.files || [];
    const attachments = [];
    for (const f of files) {
      const att = await WorkOrderAttachment.create({
        workOrderId: woId,
        fileName: f.originalname,
        filePath: `/uploads/${f.filename}`,
        fileType: f.mimetype,
        fileSize: f.size,
      });
      attachments.push(att);
    }
    res.status(201).json(attachments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', authorize('ADMIN', 'MANAGER'), async (req, res) => {
  try {
    await WorkOrder.update({ deletedAt: new Date(), status: 'Cancelled' }, { where: { id: parseInt(req.params.id) } });
    res.json({ message: 'Work order soft-deleted.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
