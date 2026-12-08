import { getConnection } from '../config/db.js';

let memoryStore = [];
let nextId = 1;
let useMemory = false;

function toRecord(row) {
  if (!row) return null;
  return {
    id: row.id,
    employee_id: row.employee_id,
    employeeCode: row.employee_code || row.employeeCode || '',
    name: row.employee_name || row.name || '',
    leave_type: row.leave_type || row.leaveType || '',
    leaveType: row.leave_type || row.leaveType || '',
    from_date: row.from_date || row.fromDate || '',
    fromDate: row.from_date || row.fromDate || '',
    to_date: row.to_date || row.toDate || '',
    toDate: row.to_date || row.toDate || '',
    days: row.days ?? 0,
    status: row.status || 'Pending',
  };
}

export async function getAll() {
  try {
    const conn = await getConnection();
    const [rows] = await conn.query(`
      SELECT l.*, e.code as employee_code, e.name as employee_name
      FROM leave_record l
      LEFT JOIN employee e ON l.employee_id = e.id
      ORDER BY l.id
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
    let employeeId = data.employee_id ?? null;
    if (data.employeeCode && !employeeId) {
      const [e] = await conn.query('SELECT id FROM employee WHERE code = ? LIMIT 1', [data.employeeCode]);
      if (e.length > 0) employeeId = e[0].id;
    }
    const leaveType = data.leave_type || data.leaveType || '';
    const fromDate = data.from_date || data.fromDate || null;
    const toDate = data.to_date || data.toDate || null;
    const days = data.days ?? 0;
    const status = data.status || 'Pending';
    const [result] = await conn.query(
      'INSERT INTO leave_record (employee_id, leave_type, from_date, to_date, days, status) VALUES (?, ?, ?, ?, ?, ?)',
      [employeeId, leaveType, fromDate, toDate, days, status]
    );
    let empCode = data.employeeCode || '';
    let empName = data.name || '';
    if (employeeId) {
      const [[emp]] = await conn.query('SELECT code, name FROM employee WHERE id = ?', [employeeId]);
      if (emp) { empCode = emp.code; empName = emp.name; }
    }
    conn.end();
    return toRecord({ id: result.insertId, employee_id: employeeId, employee_code: empCode, employee_name: empName, leave_type: leaveType, from_date: fromDate, to_date: toDate, days, status });
  } catch (error) {
    useMemory = true;
    const record = { id: nextId++, employeeCode: data.employeeCode || '', name: data.name || '', leaveType: data.leaveType || '', fromDate: data.fromDate || '', toDate: data.toDate || '', days: data.days ?? 0, status: data.status || 'Pending' };
    memoryStore.push(record);
    return record;
  }
}

export async function update(id, data) {
  try {
    const conn = await getConnection();
    let employeeId = data.employee_id ?? null;
    if (data.employeeCode && !employeeId) {
      const [e] = await conn.query('SELECT id FROM employee WHERE code = ? LIMIT 1', [data.employeeCode]);
      if (e.length > 0) employeeId = e[0].id;
    }
    const leaveType = data.leave_type || data.leaveType || '';
    const fromDate = data.from_date || data.fromDate || null;
    const toDate = data.to_date || data.toDate || null;
    const days = data.days ?? 0;
    const status = data.status || 'Pending';
    await conn.query(
      'UPDATE leave_record SET employee_id = ?, leave_type = ?, from_date = ?, to_date = ?, days = ?, status = ? WHERE id = ?',
      [employeeId, leaveType, fromDate, toDate, days, status, id]
    );
    conn.end();
    return toRecord({ id: parseInt(id, 10), employee_id: employeeId, employee_code: data.employeeCode, employee_name: data.name, leave_type: leaveType, from_date: fromDate, to_date: toDate, days, status });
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
    const [result] = await conn.query('DELETE FROM leave_record WHERE id = ?', [id]);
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
