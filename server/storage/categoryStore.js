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
    parent_id: row.parent_id,
    parent: row.parent_name || row.parent || '',
    status: row.status || 'Active',
  };
}

export async function getAll() {
  try {
    const conn = await getConnection();
    const [rows] = await conn.query('SELECT c.*, p.name as parent_name FROM category c LEFT JOIN category p ON c.parent_id = p.id ORDER BY c.id');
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
    let parentId = data.parent_id ?? null;
    if (data.parent && !parentId) {
      const [p] = await conn.query('SELECT id FROM category WHERE name = ? LIMIT 1', [data.parent]);
      if (p.length > 0) parentId = p[0].id;
    }
    const status = data.status || 'Active';
    const [result] = await conn.query(
      'INSERT INTO category (code, name, parent_id, status) VALUES (?, ?, ?, ?)',
      [code, name, parentId, status]
    );
    conn.end();
    return toRecord({ id: result.insertId, code, name, parent_id: parentId, parent_name: data.parent || '', status });
  } catch (error) {
    useMemory = true;
    const record = { id: nextId++, code: data.code, name: data.name, parent: data.parent || '', status: data.status || 'Active' };
    memoryStore.push(record);
    return record;
  }
}

export async function update(id, data) {
  try {
    const conn = await getConnection();
    const code = data.code;
    const name = data.name;
    let parentId = data.parent_id ?? null;
    if (data.parent && !parentId) {
      const [p] = await conn.query('SELECT id FROM category WHERE name = ? LIMIT 1', [data.parent]);
      if (p.length > 0) parentId = p[0].id;
    }
    const status = data.status || 'Active';
    await conn.query(
      'UPDATE category SET code = ?, name = ?, parent_id = ?, status = ? WHERE id = ?',
      [code, name, parentId, status, id]
    );
    conn.end();
    return toRecord({ id: parseInt(id, 10), code, name, parent_id: parentId, parent_name: data.parent || '', status });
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
    const [result] = await conn.query('DELETE FROM category WHERE id = ?', [id]);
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
