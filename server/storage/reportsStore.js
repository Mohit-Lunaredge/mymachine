import { getConnection } from '../config/db.js';

function formatDate(d) {
  if (!d) return '';
  const dt = new Date(d);
  return dt.toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

export async function getPurchaseReport() {
  try {
    const conn = await getConnection();
    const [rows] = await conn.query(`
      SELECT a.id, a.ref_no as invoiceNo, a.date, v.name as vendor, a.amount, a.status
      FROM asset_in a
      LEFT JOIN vendor v ON a.vendor_id = v.id
      ORDER BY a.date DESC, a.id
    `);
    conn.end();
    return rows.map((r) => ({
      id: r.id,
      invoiceNo: r.invoiceNo || r.ref_no || '',
      date: formatDate(r.date),
      vendor: r.vendor || '',
      amount: parseFloat(r.amount) ?? 0,
      status: r.status || 'Pending',
    }));
  } catch (error) {
    console.error('[Reports] purchase error:', error.message);
    return [];
  }
}

export async function getSalesReport() {
  try {
    const conn = await getConnection();
    const [rows] = await conn.query(`
      SELECT a.id, a.invoice as invoiceNo, a.date, c.name as customer, a.amount, a.status
      FROM asset_out a
      LEFT JOIN customer c ON a.customer_id = c.id
      ORDER BY a.date DESC, a.id
    `);
    conn.end();
    return rows.map((r) => ({
      id: r.id,
      invoiceNo: r.invoiceNo || '',
      date: formatDate(r.date),
      customer: r.customer || '',
      amount: parseFloat(r.amount) ?? 0,
      status: r.status || 'Pending',
    }));
  } catch (error) {
    console.error('[Reports] sales error:', error.message);
    return [];
  }
}

export async function getInvoiceReport() {
  try {
    const conn = await getConnection();
    const [purchases] = await conn.query(`
      SELECT a.id, a.ref_no as invoiceNo, a.date, v.name as party, 'Purchase' as type, a.amount, a.status
      FROM asset_in a
      LEFT JOIN vendor v ON a.vendor_id = v.id
    `);
    const [sales] = await conn.query(`
      SELECT a.id + 100000 as id, a.invoice as invoiceNo, a.date, c.name as party, 'Sale' as type, a.amount, a.status
      FROM asset_out a
      LEFT JOIN customer c ON a.customer_id = c.id
    `);
    conn.end();
    const combined = [...purchases.map((r) => ({
      id: r.id,
      invoiceNo: r.invoiceNo || '',
      date: formatDate(r.date),
      party: r.party || '',
      type: 'Purchase',
      amount: parseFloat(r.amount) ?? 0,
      status: r.status || 'Pending',
    })), ...sales.map((r) => ({
      id: r.id,
      invoiceNo: r.invoiceNo || '',
      date: formatDate(r.date),
      party: r.party || '',
      type: 'Sale',
      amount: parseFloat(r.amount) ?? 0,
      status: r.status || 'Pending',
    }))];
    combined.sort((a, b) => {
      const da = new Date(a.date.split('/').reverse().join('-'));
      const db = new Date(b.date.split('/').reverse().join('-'));
      return db - da;
    });
    return combined.map((r, i) => ({ ...r, id: i + 1 }));
  } catch (error) {
    console.error('[Reports] invoice error:', error.message);
    return [];
  }
}

export async function getStockReport() {
  try {
    const conn = await getConnection();
    const [rows] = await conn.query(`
      SELECT p.id, p.code as itemCode, p.name as itemName, c.name as category,
        COALESCE(p.current_stock, 0) as currentStock,
        COALESCE(p.min_stock, 0) as minStock,
        COALESCE(p.max_stock, 100) as maxStock,
        COALESCE(u.symbol, 'PCS') as unit,
        COALESCE(l.name, 'Warehouse A') as location,
        p.status
      FROM product p
      LEFT JOIN category c ON p.category_id = c.id
      LEFT JOIN unit u ON p.unit_id = u.id
      LEFT JOIN location l ON p.default_location_id = l.id
      ORDER BY p.id
    `);
    conn.end();
    return rows.map((r) => {
      const current = parseInt(r.currentStock, 10) ?? 0;
      const min = parseInt(r.minStock, 10) ?? 0;
      const max = parseInt(r.maxStock, 10) ?? 100;
      let status = 'In Stock';
      if (current <= 0) status = 'Out of Stock';
      else if (current <= min) status = 'Low Stock';
      return {
        id: r.id,
        itemCode: r.itemCode || '',
        itemName: r.itemName || '',
        category: r.category || '',
        currentStock: current,
        minStock: min,
        maxStock: max,
        unit: r.unit || 'PCS',
        location: r.location || 'Warehouse A',
        status,
      };
    });
  } catch (error) {
    console.error('[Reports] stock error:', error.message);
    return [];
  }
}

export async function getAssetReport() {
  try {
    const conn = await getConnection();
    const [rows] = await conn.query(`
      SELECT a.id, am.code as assetCode, am.name as assetName, c.name as category,
        l.name as location, a.purchase_value as purchaseValue, a.current_value as currentValue, a.status
      FROM asset a
      LEFT JOIN asset_master am ON a.asset_master_id = am.id
      LEFT JOIN category c ON am.category_id = c.id
      LEFT JOIN location l ON a.location_id = l.id
      ORDER BY a.id
    `);
    conn.end();
    return rows.map((r) => ({
      id: r.id,
      assetCode: r.assetCode || '',
      assetName: r.assetName || '',
      category: r.category || '',
      location: r.location || '',
      purchaseValue: parseFloat(r.purchaseValue) ?? 0,
      currentValue: parseFloat(r.currentValue) ?? 0,
      status: r.status || 'Active',
    }));
  } catch (error) {
    console.error('[Reports] asset error:', error.message);
    return [];
  }
}

export async function getDepreciationReport() {
  try {
    const conn = await getConnection();
    const [rows] = await conn.query(`
      SELECT a.id, am.code as assetCode, am.name as assetName,
        COALESCE(apd.value, '15.00') as rate,
        a.purchase_value as purchaseValue,
        (a.purchase_value - a.current_value) as depreciation,
        a.current_value as currentValue
      FROM asset a
      LEFT JOIN asset_master am ON a.asset_master_id = am.id
      LEFT JOIN category c ON am.category_id = c.id
      LEFT JOIN asset_parameter_details apd ON apd.asset_type = c.name AND apd.parameter_id = (SELECT id FROM asset_parameter WHERE code = 'AP001' LIMIT 1)
      WHERE a.purchase_value > 0
      ORDER BY a.id
    `);
    conn.end();
    const currentYear = new Date().getFullYear();
    const fiscalYear = `${currentYear - 1}-${String(currentYear).slice(-2)}`;
    return rows.map((r) => ({
      id: r.id,
      assetCode: r.assetCode || '',
      assetName: r.assetName || '',
      method: 'Straight Line',
      rate: parseFloat(r.rate) ?? 15,
      purchaseValue: parseFloat(r.purchaseValue) ?? 0,
      depreciation: parseFloat(r.depreciation) ?? 0,
      currentValue: parseFloat(r.currentValue) ?? 0,
      fiscalYear,
    }));
  } catch (error) {
    console.error('[Reports] depreciation error:', error.message);
    return [];
  }
}

export async function getPeoplesReport() {
  try {
    const conn = await getConnection();
    const [rows] = await conn.query(`
      SELECT e.id, e.code as employeeCode, e.name, dep.name as department,
        d.name as designation, b.name as branch, e.created_at, e.status
      FROM employee e
      LEFT JOIN designation d ON e.designation_id = d.id
      LEFT JOIN department dep ON e.department_id = dep.id
      LEFT JOIN branch b ON e.branch_id = b.id
      ORDER BY e.id
    `);
    conn.end();
    return rows.map((r) => ({
      id: r.id,
      employeeCode: r.employeeCode || '',
      name: r.name || '',
      department: r.department || '',
      designation: r.designation || '',
      branch: r.branch || '',
      joinDate: formatDate(r.created_at),
      status: r.status || 'Active',
    }));
  } catch (error) {
    console.error('[Reports] peoples error:', error.message);
    return [];
  }
}
