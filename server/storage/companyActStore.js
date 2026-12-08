import { getConnection } from '../config/db.js';

let memoryStore = [];
let nextId = 1;
let useMemory = false;

function toRecord(row) {
  if (!row) return null;
  return {
    id: row.id,
    section: row.section || '',
    description: row.description || '',
    status: row.status || 'Active',
  };
}

export async function getAll() {
  try {
    const conn = await getConnection();
    const [rows] = await conn.query('SELECT * FROM company_act ORDER BY id');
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
    const section = data.section || '';
    const description = data.description || '';
    const status = data.status || 'Active';
    const [result] = await conn.query(
      'INSERT INTO company_act (section, description, status) VALUES (?, ?, ?)',
      [section, description, status]
    );
    conn.end();
    return toRecord({ id: result.insertId, section, description, status });
  } catch (error) {
    useMemory = true;
    const record = { id: nextId++, section: data.section || '', description: data.description || '', status: data.status || 'Active' };
    memoryStore.push(record);
    return record;
  }
}

export async function update(id, data) {
  try {
    const conn = await getConnection();
    const section = data.section || '';
    const description = data.description || '';
    const status = data.status || 'Active';
    await conn.query(
      'UPDATE company_act SET section = ?, description = ?, status = ? WHERE id = ?',
      [section, description, status, id]
    );
    conn.end();
    return toRecord({ id: parseInt(id, 10), section, description, status });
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
    const [result] = await conn.query('DELETE FROM company_act WHERE id = ?', [id]);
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
