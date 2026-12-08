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
    date: row.date || '',
    qty: row.qty ?? 1,
    rate: parseFloat(row.rate) ?? 0,
    amount: parseFloat(row.amount) ?? 0,
    status: row.status || 'Pending',
  };
}

export async function getAll() {
  try {
    const conn = await getConnection();
    const [rows] = await conn.query(`
      SELECT a.*, v.name as vendor_name FROM asset_in a
      LEFT JOIN vendor v ON a.vendor_id = v.id
      ORDER BY a.id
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
    const date = data.date || null;
    const qty = data.qty ?? 1;
    const rate = data.rate ?? 0;
    const amount = data.amount ?? (qty * rate);
    const status = data.status || 'Pending';
    const [result] = await conn.query(
      'INSERT INTO asset_in (ref_no, asset_name, vendor_id, date, qty, rate, amount, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [refNo, assetName, vendorId, date, qty, rate, amount, status]
    );
    let vendorName = data.vendor || '';
    if (vendorId) {
      const [[v]] = await conn.query('SELECT name FROM vendor WHERE id = ?', [vendorId]);
      if (v) vendorName = v.name;
    }
    conn.end();
    return toRecord({ id: result.insertId, ref_no: refNo, asset_name: assetName, vendor_id: vendorId, vendor_name: vendorName, date, qty, rate, amount, status });
  } catch (error) {
    useMemory = true;
    const record = { id: nextId++, refNo: data.refNo || '', assetName: data.assetName || '', vendor: data.vendor || '', date: data.date || '', qty: data.qty ?? 1, rate: data.rate ?? 0, amount: data.amount ?? 0, status: data.status || 'Pending' };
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
    const date = data.date || null;
    const qty = data.qty ?? 1;
    const rate = data.rate ?? 0;
    const amount = data.amount ?? (qty * rate);
    const status = data.status || 'Pending';
    await conn.query(
      'UPDATE asset_in SET ref_no = ?, asset_name = ?, vendor_id = ?, date = ?, qty = ?, rate = ?, amount = ?, status = ? WHERE id = ?',
      [refNo, assetName, vendorId, date, qty, rate, amount, status, id]
    );
    conn.end();
    return toRecord({ id: parseInt(id, 10), ref_no: refNo, asset_name: assetName, vendor_id: vendorId, vendor_name: data.vendor, date, qty, rate, amount, status });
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
    const [result] = await conn.query('DELETE FROM asset_in WHERE id = ?', [id]);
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
