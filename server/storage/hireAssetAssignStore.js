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
    assignedTo: row.assigned_to || row.assignedTo || '',
    location: row.location || '',
    assignDate: row.assign_date || row.assignDate || '',
    expectedReturn: row.expected_return || row.expectedReturn || '',
    status: row.status || 'Assigned',
  };
}

export async function getAll() {
  try {
    const conn = await getConnection();
    const [rows] = await conn.query('SELECT * FROM hire_asset_assign ORDER BY id');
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
    const assignedTo = data.assignedTo || data.assigned_to || '';
    const location = data.location || '';
    const assignDate = data.assignDate || data.assign_date || null;
    const expectedReturn = data.expectedReturn || data.expected_return || null;
    const status = data.status || 'Assigned';
    const [result] = await conn.query(
      'INSERT INTO hire_asset_assign (ref_no, asset_name, assigned_to, location, assign_date, expected_return, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [refNo, assetName, assignedTo, location, assignDate, expectedReturn, status]
    );
    conn.end();
    return toRecord({ id: result.insertId, ref_no: refNo, asset_name: assetName, assigned_to: assignedTo, location, assign_date: assignDate, expected_return: expectedReturn, status });
  } catch (error) {
    useMemory = true;
    const record = { id: nextId++, refNo: data.refNo || '', assetName: data.assetName || '', assignedTo: data.assignedTo || '', location: data.location || '', assignDate: data.assignDate || '', expectedReturn: data.expectedReturn || '', status: data.status || 'Assigned' };
    memoryStore.push(record);
    return record;
  }
}

export async function update(id, data) {
  try {
    const conn = await getConnection();
    const refNo = data.refNo || data.ref_no || '';
    const assetName = data.assetName || data.asset_name || '';
    const assignedTo = data.assignedTo || data.assigned_to || '';
    const location = data.location || '';
    const assignDate = data.assignDate || data.assign_date || null;
    const expectedReturn = data.expectedReturn || data.expected_return || null;
    const status = data.status || 'Assigned';
    await conn.query(
      'UPDATE hire_asset_assign SET ref_no = ?, asset_name = ?, assigned_to = ?, location = ?, assign_date = ?, expected_return = ?, status = ? WHERE id = ?',
      [refNo, assetName, assignedTo, location, assignDate, expectedReturn, status, id]
    );
    conn.end();
    return toRecord({ id: parseInt(id, 10), ref_no: refNo, asset_name: assetName, assigned_to: assignedTo, location, assign_date: assignDate, expected_return: expectedReturn, status });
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
    const [result] = await conn.query('DELETE FROM hire_asset_assign WHERE id = ?', [id]);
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
