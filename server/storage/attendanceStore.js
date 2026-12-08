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
    date: row.date || '',
    check_in: row.check_in || row.checkIn || '',
    checkIn: row.check_in || row.checkIn || '',
    check_out: row.check_out || row.checkOut || '',
    checkOut: row.check_out || row.checkOut || '',
    hours: parseFloat(row.hours) ?? 0,
    status: row.status || 'Present',
  };
}

export async function getAll() {
  try {
    const conn = await getConnection();
    const [rows] = await conn.query(`
      SELECT a.*, e.code as employee_code, e.name as employee_name
      FROM attendance a
      LEFT JOIN employee e ON a.employee_id = e.id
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
    let employeeId = data.employee_id ?? null;
    if (data.employeeCode && !employeeId) {
      const [e] = await conn.query('SELECT id FROM employee WHERE code = ? LIMIT 1', [data.employeeCode]);
      if (e.length > 0) employeeId = e[0].id;
    }
    const date = data.date || null;
    const checkIn = data.check_in || data.checkIn || null;
    const checkOut = data.check_out || data.checkOut || null;
    const hours = data.hours ?? 0;
    const status = data.status || 'Present';
    const [result] = await conn.query(
      'INSERT INTO attendance (employee_id, date, check_in, check_out, hours, status) VALUES (?, ?, ?, ?, ?, ?)',
      [employeeId, date, checkIn, checkOut, hours, status]
    );
    let empCode = data.employeeCode || '';
    let empName = data.name || '';
    if (employeeId) {
      const [[emp]] = await conn.query('SELECT code, name FROM employee WHERE id = ?', [employeeId]);
      if (emp) { empCode = emp.code; empName = emp.name; }
    }
    conn.end();
    return toRecord({ id: result.insertId, employee_id: employeeId, employee_code: empCode, employee_name: empName, date, check_in: checkIn, check_out: checkOut, hours, status });
  } catch (error) {
    useMemory = true;
    const record = { id: nextId++, employeeCode: data.employeeCode || '', name: data.name || '', date: data.date || '', check_in: data.checkIn || '', check_out: data.checkOut || '', hours: data.hours ?? 0, status: data.status || 'Present' };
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
    const date = data.date || null;
    const checkIn = data.check_in || data.checkIn || null;
    const checkOut = data.check_out || data.checkOut || null;
    const hours = data.hours ?? 0;
    const status = data.status || 'Present';
    await conn.query(
      'UPDATE attendance SET employee_id = ?, date = ?, check_in = ?, check_out = ?, hours = ?, status = ? WHERE id = ?',
      [employeeId, date, checkIn, checkOut, hours, status, id]
    );
    conn.end();
    return toRecord({ id: parseInt(id, 10), employee_id: employeeId, employee_code: data.employeeCode, employee_name: data.name, date, check_in: checkIn, check_out: checkOut, hours, status });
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
    const [result] = await conn.query('DELETE FROM attendance WHERE id = ?', [id]);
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
