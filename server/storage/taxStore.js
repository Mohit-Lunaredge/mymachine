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
    rate: parseFloat(row.rate) ?? 0,
    type: row.type || '',
    status: row.status || 'Active',
  };
}

export async function getAll() {
  try {
    const conn = await getConnection();
    const [rows] = await conn.query('SELECT * FROM tax ORDER BY id');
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
    const rate = data.rate ?? 0;
    const type = data.type || '';
    const status = data.status || 'Active';
    const [result] = await conn.query(
      'INSERT INTO tax (code, name, rate, type, status) VALUES (?, ?, ?, ?, ?)',
      [code, name, rate, type, status]
    );
    conn.end();
    return toRecord({ id: result.insertId, code, name, rate, type, status });
  } catch (error) {
    useMemory = true;
    const record = { id: nextId++, code: data.code, name: data.name, rate: data.rate ?? 0, type: data.type || '', status: data.status || 'Active' };
    memoryStore.push(record);
    return record;
  }
}

export async function update(id, data) {
  try {
    const conn = await getConnection();
    const code = data.code;
    const name = data.name;
    const rate = data.rate ?? 0;
    const type = data.type || '';
    const status = data.status || 'Active';
    await conn.query(
      'UPDATE tax SET code = ?, name = ?, rate = ?, type = ?, status = ? WHERE id = ?',
      [code, name, rate, type, status, id]
    );
    conn.end();
    return toRecord({ id: parseInt(id, 10), code, name, rate, type, status });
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
    const [result] = await conn.query('DELETE FROM tax WHERE id = ?', [id]);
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
