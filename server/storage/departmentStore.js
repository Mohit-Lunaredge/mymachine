import { getConnection } from '../config/db.js';

let memoryStore = [];
let nextId = 1;
let useMemory = false;

function toRecord(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    code: row.code,
    branch: row.branch_name || row.branch || '',
    head: row.head || '',
    employees: row.employees ?? 0,
    status: row.status || 'Active',
  };
}

export async function getAll() {
  try {
    const conn = await getConnection();
    const [rows] = await conn.query(`
      SELECT d.*, b.name as branch_name
      FROM department d
      LEFT JOIN branch b ON d.branch_id = b.id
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
    const name = data.name;
    const code = data.code;
    const branchName = data.branch || '';
    const head = data.head || '';
    const employees = data.employees ?? 0;
    const status = data.status || 'Active';

    let branchId = null;
    if (branchName) {
      const [b] = await conn.query('SELECT id FROM branch WHERE name = ? LIMIT 1', [branchName]);
      if (b.length > 0) branchId = b[0].id;
    }

    const [result] = await conn.query(
      'INSERT INTO department (name, code, branch_id, head, employees, status) VALUES (?, ?, ?, ?, ?, ?)',
      [name, code, branchId, head, employees, status]
    );

    let branchNameOut = branchName;
    if (branchId) {
      const [[row]] = await conn.query('SELECT name FROM branch WHERE id = ?', [branchId]);
      if (row) branchNameOut = row.name;
    }
    conn.end();

    return toRecord({
      id: result.insertId,
      name,
      code,
      branch_name: branchNameOut,
      head,
      employees,
      status,
    });
  } catch (error) {
    useMemory = true;
    const record = {
      id: nextId++,
      name: data.name,
      code: data.code,
      branch: data.branch || '',
      head: data.head || '',
      employees: data.employees ?? 0,
      status: data.status || 'Active',
    };
    memoryStore.push(record);
    return record;
  }
}

export async function update(id, data) {
  try {
    const conn = await getConnection();
    const name = data.name;
    const code = data.code;
    const branchName = data.branch || '';
    const head = data.head || '';
    const employees = data.employees ?? 0;
    const status = data.status || 'Active';

    let branchId = null;
    if (branchName) {
      const [b] = await conn.query('SELECT id FROM branch WHERE name = ? LIMIT 1', [branchName]);
      if (b.length > 0) branchId = b[0].id;
    }

    await conn.query(
      'UPDATE department SET name = ?, code = ?, branch_id = ?, head = ?, employees = ?, status = ? WHERE id = ?',
      [name, code, branchId, head, employees, status, id]
    );

    let branchNameOut = branchName;
    if (branchId) {
      const [[row]] = await conn.query('SELECT name FROM branch WHERE id = ?', [branchId]);
      if (row) branchNameOut = row.name;
    }
    conn.end();

    return toRecord({
      id: parseInt(id, 10),
      name,
      code,
      branch_name: branchNameOut,
      head,
      employees,
      status,
    });
  } catch (error) {
    useMemory = true;
    const idx = memoryStore.findIndex((r) => r.id === parseInt(id, 10));
    if (idx >= 0) {
      memoryStore[idx] = {
        ...memoryStore[idx],
        name: data.name,
        code: data.code,
        branch: data.branch || '',
        head: data.head || '',
        employees: data.employees ?? 0,
        status: data.status || 'Active',
      };
      return memoryStore[idx];
    }
    return null;
  }
}

export async function remove(id) {
  try {
    const conn = await getConnection();
    const [result] = await conn.query('DELETE FROM department WHERE id = ?', [id]);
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
