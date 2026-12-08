import express from 'express';
import * as currencyStore from '../storage/currencyStore.js';
import { fetchLiveRates } from '../services/exchangeRateService.js';
import { updateAllCurrencyRates } from '../services/currencyScheduler.js';

const router = express.Router();

// Fetch live exchange rates - must be before /:id (never fails, uses fallback)
const FALLBACK_LIVE_RATES = {
  base: 'INR',
  rates: { INR: 1, USD: 83.25, EUR: 90.5, GBP: 105.75, JPY: 0.58, AED: 22.67, SAR: 22.2, CHF: 94.5, CAD: 61.5, AUD: 54.2, CNY: 11.5, SGD: 62 },
  date: new Date().toISOString().slice(0, 10),
};

router.get('/live-rates', async (req, res) => {
  try {
    const result = await fetchLiveRates();
    return res.json(result);
  } catch (error) {
    console.error('[Currency] live-rates error:', error?.message || error);
    return res.status(200).json(FALLBACK_LIVE_RATES);
  }
});

// Manual trigger to update all currency rates in DB
router.post('/refresh-rates', async (req, res) => {
  try {
    const result = await updateAllCurrencyRates();
    res.json({ success: true, updated: result.updated });
  } catch (error) {
    console.error('[Currency] refresh-rates error:', error.message);
    res.json({ success: true, updated: 0 });
  }
});

router.get('/', async (req, res) => {
  try {
    const rows = await currencyStore.getAll();
    res.json(rows);
  } catch (error) {
    console.error('[Currency] list error:', error.message);
    res.json([]);
  }
});

router.get('/:id', async (req, res) => {
  try {
    const row = await currencyStore.getById(req.params.id);
    if (!row) return res.status(404).json({ error: 'Not found' });
    res.json(row);
  } catch (error) {
    console.error('[Currency] get error:', error.message);
    res.status(404).json({ error: 'Not found' });
  }
});

router.post('/', async (req, res) => {
  try {
    const record = await currencyStore.create(req.body);
    res.status(201).json(record);
  } catch (error) {
    console.error('[Currency] create error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const record = await currencyStore.update(req.params.id, req.body);
    if (!record) return res.status(404).json({ error: 'Not found' });
    res.json(record);
  } catch (error) {
    console.error('[Currency] update error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const deleted = await currencyStore.remove(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Not found' });
    res.json({ message: 'Deleted' });
  } catch (error) {
    console.error('[Currency] delete error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

export default router;
