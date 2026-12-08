import { getConnection } from '../config/db.js';

let memoryStore = [];
let nextId = 1;
let useMemory = false;

function toRecord(row) {
  if (!row) return null;
  return {
    id: row.id,
    refNo: row.ref_no || row.refNo || '',
    assetName: row.asset_name || row.assetName || '',
    vendor: row.vendor_name || row.vendor || '',
    vendor_id: row.vendor_id,
    hireDate: row.hire_date || row.hireDate || '',
    returnDate: row.return_date || row.returnDate || '',
    rate: parseFloat(row.rate) ?? 0,
    qty: row.qty ?? 1,
    amount: parseFloat(row.amount) ?? 0,
    status: row.status || 'Active',
  };
}

export async function getAll() {
  try {
    const conn = await getConnection();
    const [rows] = await conn.query(`
      SELECT h.*, v.name as vendor_name FROM hire_asset h
      LEFT JOIN vendor v ON h.vendor_id = v.id
      ORDER BY h.id
    `);
    conn.end();
    return rows.map(toRecord);
  } catch (error) {
    useMemory = true;
    return memoryStore.map(toRecord);
  }
}

export async function create(data) {
  try {
    const conn = await getConnection();
    const refNo = data.refNo || data.ref_no || '';
    const assetName = data.assetName || data.asset_name || '';
    let vendorId = data.vendor_id ?? null;
    if (data.vendor && !vendorId) {
      const [v] = await conn.query('SELECT id FROM vendor WHERE name = ? LIMIT 1', [data.vendor]);
      if (v.length > 0) vendorId = v[0].id;
    }
    const hireDate = data.hireDate || data.hire_date || null;
    const returnDate = data.returnDate || data.return_date || null;
    const rate = data.rate ?? 0;
    const qty = data.qty ?? 1;
    const amount = data.amount ?? (rate * qty);
    const status = data.status || 'Active';
    const [result] = await conn.query(
      'INSERT INTO hire_asset (ref_no, asset_name, vendor_id, hire_date, return_date, rate, qty, amount, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [refNo, assetName, vendorId, hireDate, returnDate, rate, qty, amount, status]
    );
    let vendorName = data.vendor || '';
    if (vendorId) {
      const [[v]] = await conn.query('SELECT name FROM vendor WHERE id = ?', [vendorId]);
      if (v) vendorName = v.name;
    }
    conn.end();
    return toRecord({ id: result.insertId, ref_no: refNo, asset_name: assetName, vendor_id: vendorId, vendor_name: vendorName, hire_date: hireDate, return_date: returnDate, rate, qty, amount, status });
  } catch (error) {
    useMemory = true;
    const record = { id: nextId++, refNo: data.refNo || '', assetName: data.assetName || '', vendor: data.vendor || '', hireDate: data.hireDate || '', returnDate: data.returnDate || '', rate: data.rate ?? 0, qty: data.qty ?? 1, amount: data.amount ?? 0, status: data.status || 'Active' };
    memoryStore.push(record);
    return record;
  }
}

export async function update(id, data) {
  try {
    const conn = await getConnection();
    const refNo = data.refNo || data.ref_no || '';
    const assetName = data.assetName || data.asset_name || '';
    let vendorId = data.vendor_id ?? null;
    if (data.vendor && !vendorId) {
      const [v] = await conn.query('SELECT id FROM vendor WHERE name = ? LIMIT 1', [data.vendor]);
      if (v.length > 0) vendorId = v[0].id;
    }
    const hireDate = data.hireDate || data.hire_date || null;
    const returnDate = data.returnDate || data.return_date || null;
    const rate = data.rate ?? 0;
    const qty = data.qty ?? 1;
    const amount = data.amount ?? (rate * qty);
    const status = data.status || 'Active';
    await conn.query(
      'UPDATE hire_asset SET ref_no = ?, asset_name = ?, vendor_id = ?, hire_date = ?, return_date = ?, rate = ?, qty = ?, amount = ?, status = ? WHERE id = ?',
      [refNo, assetName, vendorId, hireDate, returnDate, rate, qty, amount, status, id]
    );
    conn.end();
    return toRecord({ id: parseInt(id, 10), ref_no: refNo, asset_name: assetName, vendor_id: vendorId, vendor_name: data.vendor, hire_date: hireDate, return_date: returnDate, rate, qty, amount, status });
  } catch (error) {
    useMemory = true;
    const idx = memoryStore.findIndex((r) => r.id === parseInt(id, 10));
    if (idx >= 0) {
      memoryStore[idx] = { ...memoryStore[idx], ...data };
      return memoryStore[idx];
    }
    return null;
  }
}

export async function remove(id) {
  try {
    const conn = await getConnection();
    const [result] = await conn.query('DELETE FROM hire_asset WHERE id = ?', [id]);
    conn.end();
    return result.affectedRows > 0;
  } catch (error) {
    useMemory = true;
    const idx = memoryStore.findIndex((r) => r.id === parseInt(id, 10));
    if (idx >= 0) {
      memoryStore.splice(idx, 1);
      return true;
    }
    return false;
  }
}
