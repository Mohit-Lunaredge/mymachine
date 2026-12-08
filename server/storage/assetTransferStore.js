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
    fromLocation: row.from_location_name || row.fromLocation || '',
    toLocation: row.to_location_name || row.toLocation || '',
    fromPerson: row.from_employee_name || row.fromPerson || row.fromEmployee || '',
    toPerson: row.to_employee_name || row.toPerson || row.toEmployee || '',
    transferDate: row.transfer_date || row.transferDate || '',
    status: row.status || 'Pending',
  };
}

export async function getAll() {
  try {
    const conn = await getConnection();
    const [rows] = await conn.query(`
      SELECT at.*, am.code as asset_code, am.name as asset_name,
        fl.name as from_location_name, tl.name as to_location_name,
        fe.name as from_employee_name, te.name as to_employee_name
      FROM asset_transfer at
      LEFT JOIN asset a ON at.asset_id = a.id
      LEFT JOIN asset_master am ON a.asset_master_id = am.id
      LEFT JOIN location fl ON at.from_location_id = fl.id
      LEFT JOIN location tl ON at.to_location_id = tl.id
      LEFT JOIN employee fe ON at.from_employee_id = fe.id
      LEFT JOIN employee te ON at.to_employee_id = te.id
      ORDER BY at.id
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
    let fromLocationId = data.from_location_id ?? null;
    if (data.fromLocation && !fromLocationId) {
      const [l] = await conn.query('SELECT id FROM location WHERE name = ? LIMIT 1', [data.fromLocation]);
      if (l.length > 0) fromLocationId = l[0].id;
    }
    let toLocationId = data.to_location_id ?? null;
    if (data.toLocation && !toLocationId) {
      const [l] = await conn.query('SELECT id FROM location WHERE name = ? LIMIT 1', [data.toLocation]);
      if (l.length > 0) toLocationId = l[0].id;
    }
    let fromEmployeeId = data.from_employee_id ?? null;
    if ((data.fromPerson || data.fromEmployee) && !fromEmployeeId) {
      const [e] = await conn.query('SELECT id FROM employee WHERE name = ? LIMIT 1', [data.fromPerson || data.fromEmployee]);
      if (e.length > 0) fromEmployeeId = e[0].id;
    }
    let toEmployeeId = data.to_employee_id ?? null;
    if ((data.toPerson || data.toEmployee) && !toEmployeeId) {
      const [e] = await conn.query('SELECT id FROM employee WHERE name = ? LIMIT 1', [data.toPerson || data.toEmployee]);
      if (e.length > 0) toEmployeeId = e[0].id;
    }
    const transferDate = data.transferDate || data.transfer_date || null;
    const status = data.status || 'Pending';
    const [result] = await conn.query(
      'INSERT INTO asset_transfer (asset_id, from_location_id, to_location_id, from_employee_id, to_employee_id, transfer_date, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [assetId, fromLocationId, toLocationId, fromEmployeeId, toEmployeeId, transferDate, status]
    );
    conn.end();
    return toRecord({ id: result.insertId, asset_code: data.assetCode, asset_name: data.assetName, from_location_name: data.fromLocation, to_location_name: data.toLocation, from_employee_name: data.fromPerson || data.fromEmployee, to_employee_name: data.toPerson || data.toEmployee, transfer_date: transferDate, status });
  } catch (error) {
    useMemory = true;
    const record = { id: nextId++, assetCode: data.assetCode || '', assetName: data.assetName || '', fromLocation: data.fromLocation || '', toLocation: data.toLocation || '', fromPerson: data.fromPerson || data.fromEmployee || '', toPerson: data.toPerson || data.toEmployee || '', transferDate: data.transferDate || '', status: data.status || 'Pending' };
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
    let fromLocationId = data.from_location_id ?? null;
    if (data.fromLocation && !fromLocationId) {
      const [l] = await conn.query('SELECT id FROM location WHERE name = ? LIMIT 1', [data.fromLocation]);
      if (l.length > 0) fromLocationId = l[0].id;
    }
    let toLocationId = data.to_location_id ?? null;
    if (data.toLocation && !toLocationId) {
      const [l] = await conn.query('SELECT id FROM location WHERE name = ? LIMIT 1', [data.toLocation]);
      if (l.length > 0) toLocationId = l[0].id;
    }
    let fromEmployeeId = data.from_employee_id ?? null;
    if ((data.fromPerson || data.fromEmployee) && !fromEmployeeId) {
      const [e] = await conn.query('SELECT id FROM employee WHERE name = ? LIMIT 1', [data.fromPerson || data.fromEmployee]);
      if (e.length > 0) fromEmployeeId = e[0].id;
    }
    let toEmployeeId = data.to_employee_id ?? null;
    if ((data.toPerson || data.toEmployee) && !toEmployeeId) {
      const [e] = await conn.query('SELECT id FROM employee WHERE name = ? LIMIT 1', [data.toPerson || data.toEmployee]);
      if (e.length > 0) toEmployeeId = e[0].id;
    }
    const transferDate = data.transferDate || data.transfer_date || null;
    const status = data.status || 'Pending';
    await conn.query(
      'UPDATE asset_transfer SET asset_id = ?, from_location_id = ?, to_location_id = ?, from_employee_id = ?, to_employee_id = ?, transfer_date = ?, status = ? WHERE id = ?',
      [assetId, fromLocationId, toLocationId, fromEmployeeId, toEmployeeId, transferDate, status, id]
    );
    conn.end();
    return toRecord({ id: parseInt(id, 10), asset_code: data.assetCode, asset_name: data.assetName, from_location_name: data.fromLocation, to_location_name: data.toLocation, from_employee_name: data.fromPerson || data.fromEmployee, to_employee_name: data.toPerson || data.toEmployee, transfer_date: transferDate, status });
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
    const [result] = await conn.query('DELETE FROM asset_transfer WHERE id = ?', [id]);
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
