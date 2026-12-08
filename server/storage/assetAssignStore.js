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
    assignedTo: row.assigned_to || row.assignedTo || '',
    department: row.department_name || row.department || '',
    location: row.location_name || row.location || '',
    assignDate: row.assign_date || row.assignDate || '',
    status: row.status || 'Assigned',
  };
}

export async function getAll() {
  try {
    const conn = await getConnection();
    const [rows] = await conn.query(`
      SELECT aa.*, am.code as asset_code, am.name as asset_name, e.name as assigned_to, d.name as department_name, l.name as location_name
      FROM asset_assign aa
      LEFT JOIN asset a ON aa.asset_id = a.id
      LEFT JOIN asset_master am ON a.asset_master_id = am.id
      LEFT JOIN employee e ON aa.employee_id = e.id
      LEFT JOIN department d ON aa.department_id = d.id
      LEFT JOIN location l ON aa.location_id = l.id
      ORDER BY aa.id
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
    let employeeId = data.employee_id ?? null;
    if (data.assignedTo && !employeeId) {
      const [e] = await conn.query('SELECT id FROM employee WHERE name = ? LIMIT 1', [data.assignedTo]);
      if (e.length > 0) employeeId = e[0].id;
    }
    let departmentId = data.department_id ?? null;
    if (data.department && !departmentId) {
      const [d] = await conn.query('SELECT id FROM department WHERE name = ? LIMIT 1', [data.department]);
      if (d.length > 0) departmentId = d[0].id;
    }
    let locationId = data.location_id ?? null;
    if (data.location && !locationId) {
      const [l] = await conn.query('SELECT id FROM location WHERE name = ? LIMIT 1', [data.location]);
      if (l.length > 0) locationId = l[0].id;
    }
    const assignDate = data.assignDate || data.assign_date || null;
    const status = data.status || 'Assigned';
    const [result] = await conn.query(
      'INSERT INTO asset_assign (asset_id, employee_id, department_id, location_id, assign_date, status) VALUES (?, ?, ?, ?, ?, ?)',
      [assetId, employeeId, departmentId, locationId, assignDate, status]
    );
    conn.end();
    return toRecord({ id: result.insertId, asset_code: data.assetCode, asset_name: data.assetName, assigned_to: data.assignedTo, department_name: data.department, location_name: data.location, assign_date: assignDate, status });
  } catch (error) {
    useMemory = true;
    const record = { id: nextId++, assetCode: data.assetCode || '', assetName: data.assetName || '', assignedTo: data.assignedTo || '', department: data.department || '', location: data.location || '', assignDate: data.assignDate || '', status: data.status || 'Assigned' };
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
    let employeeId = data.employee_id ?? null;
    if (data.assignedTo && !employeeId) {
      const [e] = await conn.query('SELECT id FROM employee WHERE name = ? LIMIT 1', [data.assignedTo]);
      if (e.length > 0) employeeId = e[0].id;
    }
    let departmentId = data.department_id ?? null;
    if (data.department && !departmentId) {
      const [d] = await conn.query('SELECT id FROM department WHERE name = ? LIMIT 1', [data.department]);
      if (d.length > 0) departmentId = d[0].id;
    }
    let locationId = data.location_id ?? null;
    if (data.location && !locationId) {
      const [l] = await conn.query('SELECT id FROM location WHERE name = ? LIMIT 1', [data.location]);
      if (l.length > 0) locationId = l[0].id;
    }
    const assignDate = data.assignDate || data.assign_date || null;
    const status = data.status || 'Assigned';
    await conn.query(
      'UPDATE asset_assign SET asset_id = ?, employee_id = ?, department_id = ?, location_id = ?, assign_date = ?, status = ? WHERE id = ?',
      [assetId, employeeId, departmentId, locationId, assignDate, status, id]
    );
    conn.end();
    return toRecord({ id: parseInt(id, 10), asset_code: data.assetCode, asset_name: data.assetName, assigned_to: data.assignedTo, department_name: data.department, location_name: data.location, assign_date: assignDate, status });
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
    const [result] = await conn.query('DELETE FROM asset_assign WHERE id = ?', [id]);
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
