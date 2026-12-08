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
    month: row.month || '',
    basic: parseFloat(row.basic) ?? 0,
    allowances: parseFloat(row.allowances) ?? 0,
    deductions: parseFloat(row.deductions) ?? 0,
    netSalary: parseFloat(row.net_salary) ?? parseFloat(row.netSalary) ?? 0,
    status: row.status || 'Pending',
  };
}

export async function getAll() {
  try {
    const conn = await getConnection();
    const [rows] = await conn.query(`
      SELECT p.*, e.code as employee_code, e.name as employee_name
      FROM payroll p
      LEFT JOIN employee e ON p.employee_id = e.id
      ORDER BY p.id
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
    if (data.name && !employeeId) {
      const [e] = await conn.query('SELECT id FROM employee WHERE name = ? LIMIT 1', [data.name]);
      if (e.length > 0) employeeId = e[0].id;
    }
    const month = data.month || '';
    const basic = data.basic ?? 0;
    const allowances = data.allowances ?? 0;
    const deductions = data.deductions ?? 0;
    const netSalary = (basic + allowances - deductions) || (data.netSalary ?? 0);
    const status = data.status || 'Pending';
    const [result] = await conn.query(
      'INSERT INTO payroll (employee_id, month, basic, allowances, deductions, net_salary, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [employeeId, month, basic, allowances, deductions, netSalary, status]
    );
    let empCode = data.employeeCode || '';
    let empName = data.name || '';
    if (employeeId) {
      const [[emp]] = await conn.query('SELECT code, name FROM employee WHERE id = ?', [employeeId]);
      if (emp) { empCode = emp.code; empName = emp.name; }
    }
    conn.end();
    return toRecord({ id: result.insertId, employee_id: employeeId, employee_code: empCode, employee_name: empName, month, basic, allowances, deductions, net_salary: netSalary, status });
  } catch (error) {
    useMemory = true;
    const basic = data.basic ?? 0;
    const allowances = data.allowances ?? 0;
    const deductions = data.deductions ?? 0;
    const record = { id: nextId++, employeeCode: data.employeeCode || '', name: data.name || '', month: data.month || '', basic, allowances, deductions, netSalary: basic + allowances - deductions, status: data.status || 'Pending' };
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
    const month = data.month || '';
    const basic = data.basic ?? 0;
    const allowances = data.allowances ?? 0;
    const deductions = data.deductions ?? 0;
    const netSalary = (basic + allowances - deductions) || (data.netSalary ?? 0);
    const status = data.status || 'Pending';
    await conn.query(
      'UPDATE payroll SET employee_id = ?, month = ?, basic = ?, allowances = ?, deductions = ?, net_salary = ?, status = ? WHERE id = ?',
      [employeeId, month, basic, allowances, deductions, netSalary, status, id]
    );
    conn.end();
    return toRecord({ id: parseInt(id, 10), employee_id: employeeId, employee_code: data.employeeCode, employee_name: data.name, month, basic, allowances, deductions, net_salary: netSalary, status });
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
    const [result] = await conn.query('DELETE FROM payroll WHERE id = ?', [id]);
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
