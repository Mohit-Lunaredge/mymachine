import express from 'express';
import * as financialYearStore from '../storage/financialYearStore.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const rows = await financialYearStore.getAll();
    res.json(rows);
  } catch (error) {
    console.error('[FinancialYear] list error:', error.message);
    res.json([]);
  }
});

router.post('/', async (req, res) => {
  try {
    const record = await financialYearStore.create(req.body);
    res.status(201).json(record);
  } catch (error) {
    console.error('[FinancialYear] create error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

export default router;
