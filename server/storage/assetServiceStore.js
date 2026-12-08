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
    serviceType: row.service_type || row.serviceType || '',
    dueDate: row.due_date || row.dueDate || '',
    lastServiceDate: row.last_service_date || row.lastServiceDate || '',
    vendor: row.vendor || '',
    status: row.status || 'Scheduled',
  };
}

export async function getAll() {
  try {
    const conn = await getConnection();
    const [rows] = await conn.query(`
      SELECT asv.*, am.code as asset_code, am.name as asset_name
      FROM asset_service asv
      LEFT JOIN asset a ON asv.asset_id = a.id
      LEFT JOIN asset_master am ON a.asset_master_id = am.id
      ORDER BY asv.id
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
        SELECT a.id FROM asset a JOIN asset_master am ON a.asset_master_id = am.id
        WHERE am.code = ? OR a.id = ? LIMIT 1
      `, [data.assetCode, data.asset_id]);
      if (a.length > 0) assetId = a[0].id;
    }
    const serviceType = data.serviceType || data.service_type || '';
    const dueDate = data.dueDate || data.due_date || null;
    const lastServiceDate = data.lastServiceDate || data.last_service_date || null;
    const vendor = data.vendor || '';
    const status = data.status || 'Scheduled';
    const [result] = await conn.query(
      'INSERT INTO asset_service (asset_id, service_type, due_date, last_service_date, vendor, status) VALUES (?, ?, ?, ?, ?, ?)',
      [assetId, serviceType, dueDate, lastServiceDate, vendor, status]
    );
    conn.end();
    return toRecord({ id: result.insertId, asset_code: data.assetCode, asset_name: data.assetName, service_type: serviceType, due_date: dueDate, last_service_date: lastServiceDate, vendor, status });
  } catch (error) {
    useMemory = true;
    const record = { id: nextId++, assetCode: data.assetCode || '', assetName: data.assetName || '', serviceType: data.serviceType || '', dueDate: data.dueDate || '', lastServiceDate: data.lastServiceDate || '', vendor: data.vendor || '', status: data.status || 'Scheduled' };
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
    const serviceType = data.serviceType || data.service_type || '';
    const dueDate = data.dueDate || data.due_date || null;
    const lastServiceDate = data.lastServiceDate || data.last_service_date || null;
    const vendor = data.vendor || '';
    const status = data.status || 'Scheduled';
    await conn.query(
      'UPDATE asset_service SET asset_id = ?, service_type = ?, due_date = ?, last_service_date = ?, vendor = ?, status = ? WHERE id = ?',
      [assetId, serviceType, dueDate, lastServiceDate, vendor, status, id]
    );
    conn.end();
    return toRecord({ id: parseInt(id, 10), asset_code: data.assetCode, asset_name: data.assetName, service_type: serviceType, due_date: dueDate, last_service_date: lastServiceDate, vendor, status });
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
    const [result] = await conn.query('DELETE FROM asset_service WHERE id = ?', [id]);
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
