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
    level: row.level || '',
    department: row.department || '',
    status: row.status || 'Active',
  };
}

export async function getAll() {
  try {
    const conn = await getConnection();
    const [rows] = await conn.query('SELECT * FROM designation ORDER BY id');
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
    const level = data.level || '';
    const department = data.department || '';
    const status = data.status || 'Active';

    const [result] = await conn.query(
      'INSERT INTO designation (name, code, level, department, status) VALUES (?, ?, ?, ?, ?)',
      [name, code, level, department, status]
    );
    conn.end();

    return toRecord({
      id: result.insertId,
      name,
      code,
      level,
      department,
      status,
    });
  } catch (error) {
    useMemory = true;
    const record = {
      id: nextId++,
      name: data.name,
      code: data.code,
      level: data.level || '',
      department: data.department || '',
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
    const level = data.level || '';
    const department = data.department || '';
    const status = data.status || 'Active';

    await conn.query(
      'UPDATE designation SET name = ?, code = ?, level = ?, department = ?, status = ? WHERE id = ?',
      [name, code, level, department, status, id]
    );
    conn.end();

    return toRecord({
      id: parseInt(id, 10),
      name,
      code,
      level,
      department,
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
        level: data.level || '',
        department: data.department || '',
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
    const [result] = await conn.query('DELETE FROM designation WHERE id = ?', [id]);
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
