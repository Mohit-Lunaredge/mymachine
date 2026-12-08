import express from 'express';
import * as reportsStore from '../storage/reportsStore.js';

const router = express.Router();

router.get('/purchase', async (req, res) => {
  try {
    const rows = await reportsStore.getPurchaseReport();
    res.json(Array.isArray(rows) ? rows : []);
  } catch (error) {
    console.error('[Reports] purchase error:', error.message);
    res.status(200).json([]);
  }
});

router.get('/sales', async (req, res) => {
  try {
    const rows = await reportsStore.getSalesReport();
    res.json(Array.isArray(rows) ? rows : []);
  } catch (error) {
    console.error('[Reports] sales error:', error.message);
    res.status(200).json([]);
  }
});

router.get('/invoice', async (req, res) => {
  try {
    const rows = await reportsStore.getInvoiceReport();
    res.json(Array.isArray(rows) ? rows : []);
  } catch (error) {
    console.error('[Reports] invoice error:', error.message);
    res.status(200).json([]);
  }
});

router.get('/stock', async (req, res) => {
  try {
    const rows = await reportsStore.getStockReport();
    res.json(Array.isArray(rows) ? rows : []);
  } catch (error) {
    console.error('[Reports] stock error:', error.message);
    res.status(200).json([]);
  }
});

router.get('/asset', async (req, res) => {
  try {
    const rows = await reportsStore.getAssetReport();
    res.json(Array.isArray(rows) ? rows : []);
  } catch (error) {
    console.error('[Reports] asset error:', error.message);
    res.status(200).json([]);
  }
});

router.get('/depreciation', async (req, res) => {
  try {
    const rows = await reportsStore.getDepreciationReport();
    res.json(Array.isArray(rows) ? rows : []);
  } catch (error) {
    console.error('[Reports] depreciation error:', error.message);
    res.status(200).json([]);
  }
});

router.get('/peoples', async (req, res) => {
  try {
    const rows = await reportsStore.getPeoplesReport();
    res.json(Array.isArray(rows) ? rows : []);
  } catch (error) {
    console.error('[Reports] peoples error:', error.message);
    res.status(200).json([]);
  }
});

export default router;
