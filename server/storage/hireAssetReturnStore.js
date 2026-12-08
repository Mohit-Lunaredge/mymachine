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
    returnedBy: row.returned_by || row.returnedBy || '',
    returnDate: row.return_date || row.returnDate || '',
    condition: row.condition_status || row.condition || '',
    charges: parseFloat(row.charges) ?? 0,
    status: row.status || 'Pending',
  };
}

export async function getAll() {
  try {
    const conn = await getConnection();
    const [rows] = await conn.query('SELECT * FROM hire_asset_return ORDER BY id');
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
    const returnedBy = data.returnedBy || data.returned_by || '';
    const returnDate = data.returnDate || data.return_date || null;
    const condition = data.condition || data.condition_status || '';
    const charges = data.charges ?? 0;
    const status = data.status || 'Pending';
    const [result] = await conn.query(
      'INSERT INTO hire_asset_return (ref_no, asset_name, returned_by, return_date, condition_status, charges, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [refNo, assetName, returnedBy, returnDate, condition, charges, status]
    );
    conn.end();
    return toRecord({ id: result.insertId, ref_no: refNo, asset_name: assetName, returned_by: returnedBy, return_date: returnDate, condition_status: condition, charges, status });
  } catch (error) {
    useMemory = true;
    const record = { id: nextId++, refNo: data.refNo || '', assetName: data.assetName || '', returnedBy: data.returnedBy || '', returnDate: data.returnDate || '', condition: data.condition || '', charges: data.charges ?? 0, status: data.status || 'Pending' };
    memoryStore.push(record);
    return record;
  }
}

export async function update(id, data) {
  try {
    const conn = await getConnection();
    const refNo = data.refNo || data.ref_no || '';
    const assetName = data.assetName || data.asset_name || '';
    const returnedBy = data.returnedBy || data.returned_by || '';
    const returnDate = data.returnDate || data.return_date || null;
    const condition = data.condition || data.condition_status || '';
    const charges = data.charges ?? 0;
    const status = data.status || 'Pending';
    await conn.query(
      'UPDATE hire_asset_return SET ref_no = ?, asset_name = ?, returned_by = ?, return_date = ?, condition_status = ?, charges = ?, status = ? WHERE id = ?',
      [refNo, assetName, returnedBy, returnDate, condition, charges, status, id]
    );
    conn.end();
    return toRecord({ id: parseInt(id, 10), ref_no: refNo, asset_name: assetName, returned_by: returnedBy, return_date: returnDate, condition_status: condition, charges, status });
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
    const [result] = await conn.query('DELETE FROM hire_asset_return WHERE id = ?', [id]);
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
