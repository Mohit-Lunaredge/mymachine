import { getConnection } from '../config/db.js';

let memoryStore = [];
let nextId = 1;
let useMemory = false;

function toRecord(row) {
  if (!row) return null;
  return {
    id: row.id,
    code: row.code,
    name: row.name,
    designation_id: row.designation_id,
    designation: row.designation_name || row.designation || '',
    department_id: row.department_id,
    department: row.department_name || row.department || '',
    branch_id: row.branch_id,
    branch: row.branch_name || row.branch || '',
    email: row.email || '',
    phone: row.phone || '',
    status: row.status || 'Active',
  };
}

export async function getAll() {
  try {
    const conn = await getConnection();
    const [rows] = await conn.query(`
      SELECT e.*, d.name as designation_name, dep.name as department_name, b.name as branch_name
      FROM employee e
      LEFT JOIN designation d ON e.designation_id = d.id
      LEFT JOIN department dep ON e.department_id = dep.id
      LEFT JOIN branch b ON e.branch_id = b.id
      ORDER BY e.id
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
    const code = data.code;
    const name = data.name;
    let designationId = data.designation_id ?? null;
    let departmentId = data.department_id ?? null;
    let branchId = data.branch_id ?? null;
    if (data.designation && !designationId) {
      const [d] = await conn.query('SELECT id FROM designation WHERE name = ? LIMIT 1', [data.designation]);
      if (d.length > 0) designationId = d[0].id;
    }
    if (data.department && !departmentId) {
      const [d] = await conn.query('SELECT id FROM department WHERE name = ? LIMIT 1', [data.department]);
      if (d.length > 0) departmentId = d[0].id;
    }
    if (data.branch && !branchId) {
      const [b] = await conn.query('SELECT id FROM branch WHERE name = ? LIMIT 1', [data.branch]);
      if (b.length > 0) branchId = b[0].id;
    }
    const email = data.email || '';
    const phone = data.phone || '';
    const status = data.status || 'Active';
    const [result] = await conn.query(
      'INSERT INTO employee (code, name, designation_id, department_id, branch_id, email, phone, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [code, name, designationId, departmentId, branchId, email, phone, status]
    );
    conn.end();
    return toRecord({ id: result.insertId, code, name, designation_id: designationId, designation_name: data.designation, department_id: departmentId, department_name: data.department, branch_id: branchId, branch_name: data.branch, email, phone, status });
  } catch (error) {
    useMemory = true;
    const record = { id: nextId++, code: data.code, name: data.name, designation: data.designation || '', department: data.department || '', branch: data.branch || '', email: data.email || '', phone: data.phone || '', status: data.status || 'Active' };
    memoryStore.push(record);
    return record;
  }
}

export async function update(id, data) {
  try {
    const conn = await getConnection();
    const code = data.code;
    const name = data.name;
    let designationId = data.designation_id ?? null;
    let departmentId = data.department_id ?? null;
    let branchId = data.branch_id ?? null;
    if (data.designation && !designationId) {
      const [d] = await conn.query('SELECT id FROM designation WHERE name = ? LIMIT 1', [data.designation]);
      if (d.length > 0) designationId = d[0].id;
    }
    if (data.department && !departmentId) {
      const [d] = await conn.query('SELECT id FROM department WHERE name = ? LIMIT 1', [data.department]);
      if (d.length > 0) departmentId = d[0].id;
    }
    if (data.branch && !branchId) {
      const [b] = await conn.query('SELECT id FROM branch WHERE name = ? LIMIT 1', [data.branch]);
      if (b.length > 0) branchId = b[0].id;
    }
    const email = data.email || '';
    const phone = data.phone || '';
    const status = data.status || 'Active';
    await conn.query(
      'UPDATE employee SET code = ?, name = ?, designation_id = ?, department_id = ?, branch_id = ?, email = ?, phone = ?, status = ? WHERE id = ?',
      [code, name, designationId, departmentId, branchId, email, phone, status, id]
    );
    conn.end();
    return toRecord({ id: parseInt(id, 10), code, name, designation_id: designationId, designation_name: data.designation, department_id: departmentId, department_name: data.department, branch_id: branchId, branch_name: data.branch, email, phone, status });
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
    const [result] = await conn.query('DELETE FROM employee WHERE id = ?', [id]);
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
