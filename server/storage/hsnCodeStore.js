import { getConnection } from '../config/db.js';

let memoryStore = [];
let nextId = 1;
let useMemory = false;

function toRecord(row) {
  if (!row) return null;
  return {
    id: row.id,
    code: row.code,
    description: row.description || '',
    gstRate: parseFloat(row.gst_rate) ?? 0,
    status: row.status || 'Active',
  };
}

export async function getAll() {
  try {
    const conn = await getConnection();
    const [rows] = await conn.query('SELECT * FROM hsn_code ORDER BY id');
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
    const description = data.description || '';
    const gstRate = data.gstRate ?? data.gst_rate ?? 0;
    const status = data.status || 'Active';
    const [result] = await conn.query(
      'INSERT INTO hsn_code (code, description, gst_rate, status) VALUES (?, ?, ?, ?)',
      [code, description, gstRate, status]
    );
    conn.end();
    return toRecord({ id: result.insertId, code, description, gst_rate: gstRate, status });
  } catch (error) {
    useMemory = true;
    const record = { id: nextId++, code: data.code, description: data.description || '', gstRate: data.gstRate ?? data.gst_rate ?? 0, status: data.status || 'Active' };
    memoryStore.push(record);
    return record;
  }
}

export async function update(id, data) {
  try {
    const conn = await getConnection();
    const code = data.code;
    const description = data.description || '';
    const gstRate = data.gstRate ?? data.gst_rate ?? 0;
    const status = data.status || 'Active';
    await conn.query(
      'UPDATE hsn_code SET code = ?, description = ?, gst_rate = ?, status = ? WHERE id = ?',
      [code, description, gstRate, status, id]
    );
    conn.end();
    return toRecord({ id: parseInt(id, 10), code, description, gst_rate: gstRate, status });
  } catch (error) {
    useMemory = true;
    const idx = memoryStore.findIndex((r) => r.id === parseInt(id, 10));
    if (idx >= 0) {
      memoryStore[idx] = { ...memoryStore[idx], ...data, gstRate: data.gstRate ?? data.gst_rate };
      return memoryStore[idx];
    }
    return null;
  }
}

export async function remove(id) {
  try {
    const conn = await getConnection();
    const [result] = await conn.query('DELETE FROM hsn_code WHERE id = ?', [id]);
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
