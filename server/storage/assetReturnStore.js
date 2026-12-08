import { getConnection } from '../config/db.js';

let memoryStore = [];
let nextId = 1;
let useMemory = false;

function toRecord(row) {
  if (!row) return null;
  return {
    id: row.id,
    assetCode: row.asset_code || row.assetCode || '',
    assetName: row.asset_name || row.assetName || '',
    returnedBy: row.returned_by_name || row.returnedBy || '',
    returnDate: row.return_date || row.returnDate || '',
    condition: row.condition_status || row.condition || row.conditionStatus || '',
    reason: row.reason || '',
    status: row.status || 'Returned',
  };
}

export async function getAll() {
  try {
    const conn = await getConnection();
    const [rows] = await conn.query(`
      SELECT ar.*, am.code as asset_code, am.name as asset_name, e.name as returned_by_name
      FROM asset_return ar
      LEFT JOIN asset a ON ar.asset_id = a.id
      LEFT JOIN asset_master am ON a.asset_master_id = am.id
      LEFT JOIN employee e ON ar.returned_by = e.id
      ORDER BY ar.id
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
    let assetId = data.asset_id ?? null;
    if ((data.assetCode || data.asset_id) && !assetId) {
      const [a] = await conn.query(`
        SELECT a.id FROM asset a
        JOIN asset_master am ON a.asset_master_id = am.id
        WHERE am.code = ? OR a.id = ? LIMIT 1
      `, [data.assetCode, data.asset_id]);
      if (a.length > 0) assetId = a[0].id;
    }
    let returnedById = data.returned_by ?? data.employee_id ?? null;
    if (data.returnedBy && !returnedById) {
      const [e] = await conn.query('SELECT id FROM employee WHERE name = ? LIMIT 1', [data.returnedBy]);
      if (e.length > 0) returnedById = e[0].id;
    }
    const returnDate = data.returnDate || data.return_date || null;
    const conditionStatus = data.condition || data.conditionStatus || data.condition_status || '';
    const reason = data.reason || '';
    const status = data.status || 'Returned';
    const [result] = await conn.query(
      'INSERT INTO asset_return (asset_id, returned_by, return_date, condition_status, reason, status) VALUES (?, ?, ?, ?, ?, ?)',
      [assetId, returnedById, returnDate, conditionStatus, reason, status]
    );
    conn.end();
    return toRecord({ id: result.insertId, asset_code: data.assetCode, asset_name: data.assetName, returned_by_name: data.returnedBy, return_date: returnDate, condition_status: conditionStatus, reason, status });
  } catch (error) {
    useMemory = true;
    const record = { id: nextId++, assetCode: data.assetCode || '', assetName: data.assetName || '', returnedBy: data.returnedBy || '', returnDate: data.returnDate || '', conditionStatus: data.conditionStatus || '', reason: data.reason || '', status: data.status || 'Returned' };
    memoryStore.push(record);
    return record;
  }
}

export async function update(id, data) {
  try {
    const conn = await getConnection();
    let assetId = data.asset_id ?? null;
    if ((data.assetCode || data.asset_id) && !assetId) {
      const [a] = await conn.query(`
        SELECT a.id FROM asset a JOIN asset_master am ON a.asset_master_id = am.id
        WHERE am.code = ? OR a.id = ? LIMIT 1
      `, [data.assetCode, data.asset_id]);
      if (a.length > 0) assetId = a[0].id;
    }
    let returnedById = data.returned_by ?? data.employee_id ?? null;
    if (data.returnedBy && !returnedById) {
      const [e] = await conn.query('SELECT id FROM employee WHERE name = ? LIMIT 1', [data.returnedBy]);
      if (e.length > 0) returnedById = e[0].id;
    }
    const returnDate = data.returnDate || data.return_date || null;
    const conditionStatus = data.condition || data.conditionStatus || data.condition_status || '';
    const reason = data.reason || '';
    const status = data.status || 'Returned';
    await conn.query(
      'UPDATE asset_return SET asset_id = ?, returned_by = ?, return_date = ?, condition_status = ?, reason = ?, status = ? WHERE id = ?',
      [assetId, returnedById, returnDate, conditionStatus, reason, status, id]
    );
    conn.end();
    return toRecord({ id: parseInt(id, 10), asset_code: data.assetCode, asset_name: data.assetName, returned_by_name: data.returnedBy, return_date: returnDate, condition_status: conditionStatus, reason, status });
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
    const [result] = await conn.query('DELETE FROM asset_return WHERE id = ?', [id]);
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
