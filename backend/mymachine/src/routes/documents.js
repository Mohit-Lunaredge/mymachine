import express from 'express';
import { Document, Op } from '../models/index.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { getCompanyFilter } from '../middleware/tenantScope.js';

const router = express.Router();
router.use(authenticate);

// GET / - List documents
router.get('/', async (req, res) => {
  try {
    const companyFilter = getCompanyFilter(req);
    const where = { deletedAt: null, ...companyFilter };
    if (req.query.status) where.status = req.query.status;
    if (req.query.entityType) where.entityType = req.query.entityType;

    const docs = await Document.findAll({ where, order: [['createdAt', 'DESC']] });
    res.json(docs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /:id
router.get('/:id', async (req, res) => {
  try {
    const companyFilter = getCompanyFilter(req);
    const doc = await Document.findOne({ where: { id: req.params.id, deletedAt: null, ...companyFilter } });
    if (!doc) return res.status(404).json({ error: 'Document not found.' });
    res.json(doc);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /
router.post('/', async (req, res) => {
  try {
    const data = { ...req.body };
    if (!data.companyId && req.companyId) data.companyId = req.companyId;
    if (!data.filePath) data.filePath = '/documents/' + (data.title || 'untitled').replace(/\s+/g, '-').toLowerCase() + '.pdf';
    const doc = await Document.create(data);
    res.status(201).json(doc);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /:id
router.put('/:id', async (req, res) => {
  try {
    const companyFilter = getCompanyFilter(req);
    const doc = await Document.findOne({ where: { id: req.params.id, deletedAt: null, ...companyFilter } });
    if (!doc) return res.status(404).json({ error: 'Document not found.' });
    await doc.update(req.body);
    res.json(doc);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /:id
router.delete('/:id', authorize('SUPER_ADMIN', 'ADMIN', 'MANAGER'), async (req, res) => {
  try {
    const companyFilter = getCompanyFilter(req);
    const doc = await Document.findOne({ where: { id: req.params.id, ...companyFilter } });
    if (!doc) return res.status(404).json({ error: 'Document not found.' });
    await doc.update({ deletedAt: new Date() });
    res.json({ message: 'Document deleted.' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
