import { getConnection } from '../config/db.js';

let memoryStore = [];
let nextId = 1;
let useMemory = false;

function toRecord(row) {
  if (!row) return null;
  return {
    id: row.id,
    parameter_id: row.parameter_id,
    parameter: row.parameter_name || row.parameter || '',
    asset_type: row.asset_type || '',
    value: row.value || '',
    unit: row.unit || '',
    status: row.status || 'Active',
  };
}

export async function getAll() {
  try {
    const conn = await getConnection();
    const [rows] = await conn.query(`
      SELECT d.*, p.name as parameter_name FROM asset_parameter_details d
      LEFT JOIN asset_parameter p ON d.parameter_id = p.id
      ORDER BY d.id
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
    let parameterId = data.parameter_id ?? null;
    if (data.parameter && !parameterId) {
      const [p] = await conn.query('SELECT id FROM asset_parameter WHERE name = ? LIMIT 1', [data.parameter]);
      if (p.length > 0) parameterId = p[0].id;
    }
    const assetType = data.asset_type || '';
    const value = data.value || '';
    const unit = data.unit || '';
    const status = data.status || 'Active';
    const [result] = await conn.query(
      'INSERT INTO asset_parameter_details (parameter_id, asset_type, value, unit, status) VALUES (?, ?, ?, ?, ?)',
      [parameterId, assetType, value, unit, status]
    );
    conn.end();
    return toRecord({ id: result.insertId, parameter_id: parameterId, parameter_name: data.parameter, asset_type: assetType, value, unit, status });
  } catch (error) {
    useMemory = true;
    const record = { id: nextId++, parameter: data.parameter || '', asset_type: data.asset_type || '', value: data.value || '', unit: data.unit || '', status: data.status || 'Active' };
    memoryStore.push(record);
    return record;
  }
}

export async function update(id, data) {
  try {
    const conn = await getConnection();
    let parameterId = data.parameter_id ?? null;
    if (data.parameter && !parameterId) {
      const [p] = await conn.query('SELECT id FROM asset_parameter WHERE name = ? LIMIT 1', [data.parameter]);
      if (p.length > 0) parameterId = p[0].id;
    }
    const assetType = data.asset_type || '';
    const value = data.value || '';
    const unit = data.unit || '';
    const status = data.status || 'Active';
    await conn.query(
      'UPDATE asset_parameter_details SET parameter_id = ?, asset_type = ?, value = ?, unit = ?, status = ? WHERE id = ?',
      [parameterId, assetType, value, unit, status, id]
    );
    conn.end();
    return toRecord({ id: parseInt(id, 10), parameter_id: parameterId, parameter_name: data.parameter, asset_type: assetType, value, unit, status });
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
    const [result] = await conn.query('DELETE FROM asset_parameter_details WHERE id = ?', [id]);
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
