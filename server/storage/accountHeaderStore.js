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
    type: row.type || '',
    category: row.category || '',
    status: row.status || 'Active',
  };
}

export async function getAll() {
  try {
    const conn = await getConnection();
    const [rows] = await conn.query('SELECT * FROM account_header ORDER BY id');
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
    const type = data.type || '';
    const category = data.category || '';
    const status = data.status || 'Active';

    const [result] = await conn.query(
      'INSERT INTO account_header (code, name, type, category, status) VALUES (?, ?, ?, ?, ?)',
      [code, name, type, category, status]
    );
    conn.end();

    return toRecord({
      id: result.insertId,
      code,
      name,
      type,
      category,
      status,
    });
  } catch (error) {
    useMemory = true;
    const record = {
      id: nextId++,
      code: data.code,
      name: data.name,
      type: data.type || '',
      category: data.category || '',
      status: data.status || 'Active',
    };
    memoryStore.push(record);
    return record;
  }
}

export async function update(id, data) {
  try {
    const conn = await getConnection();
    const code = data.code;
    const name = data.name;
    const type = data.type || '';
    const category = data.category || '';
    const status = data.status || 'Active';

    await conn.query(
      'UPDATE account_header SET code = ?, name = ?, type = ?, category = ?, status = ? WHERE id = ?',
      [code, name, type, category, status, id]
    );
    conn.end();

    return toRecord({
      id: parseInt(id, 10),
      code,
      name,
      type,
      category,
      status,
    });
  } catch (error) {
    useMemory = true;
    const idx = memoryStore.findIndex((r) => r.id === parseInt(id, 10));
    if (idx >= 0) {
      memoryStore[idx] = {
        ...memoryStore[idx],
        code: data.code,
        name: data.name,
        type: data.type || '',
        category: data.category || '',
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
    const [result] = await conn.query('DELETE FROM account_header WHERE id = ?', [id]);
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
