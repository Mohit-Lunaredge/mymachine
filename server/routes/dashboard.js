import express from 'express';
import { getConnection } from '../config/db.js';

const router = express.Router();

// Dashboard summary - returns counts and basic stats
router.get('/summary', async (req, res) => {
  try {
    const conn = await getConnection();
    
    const [currencyCount] = await conn.query('SELECT COUNT(*) as count FROM currency');
    const [customerCount] = await conn.query('SELECT COUNT(*) as count FROM customer');
    const [vendorCount] = await conn.query('SELECT COUNT(*) as count FROM vendor');
    const [companyCount] = await conn.query('SELECT COUNT(*) as count FROM company');
    const [assetCount] = await conn.query('SELECT COUNT(*) as count FROM asset');
    const [employeeCount] = await conn.query('SELECT COUNT(*) as count FROM employee');
    
    conn.end();
    
    res.json({
      currency: currencyCount[0].count,
      customers: customerCount[0].count,
      vendors: vendorCount[0].count,
      companies: companyCount[0].count,
      assets: assetCount[0].count,
      employees: employeeCount[0].count,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
