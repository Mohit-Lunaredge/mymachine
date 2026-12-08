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
    valid_from: row.valid_from || '',
    valid_to: row.valid_to || '',
    products_count: row.products_count ?? 0,
    status: row.status || 'Active',
  };
}

export async function getAll() {
  try {
    const conn = await getConnection();
    const [rows] = await conn.query('SELECT * FROM price_list ORDER BY id');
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
    const validFrom = data.valid_from || data.validFrom || null;
    const validTo = data.valid_to || data.validTo || null;
    const productsCount = data.products_count ?? data.productsCount ?? 0;
    const status = data.status || 'Active';
    const [result] = await conn.query(
      'INSERT INTO price_list (code, name, valid_from, valid_to, products_count, status) VALUES (?, ?, ?, ?, ?, ?)',
      [code, name, validFrom, validTo, productsCount, status]
    );
    conn.end();
    return toRecord({ id: result.insertId, code, name, valid_from: validFrom, valid_to: validTo, products_count: productsCount, status });
  } catch (error) {
    useMemory = true;
    const record = { id: nextId++, code: data.code, name: data.name, valid_from: data.valid_from || '', valid_to: data.valid_to || '', products_count: data.products_count ?? 0, status: data.status || 'Active' };
    memoryStore.push(record);
    return record;
  }
}

export async function update(id, data) {
  try {
    const conn = await getConnection();
    const code = data.code;
    const name = data.name;
    const validFrom = data.valid_from || data.validFrom || null;
    const validTo = data.valid_to || data.validTo || null;
    const productsCount = data.products_count ?? data.productsCount ?? 0;
    const status = data.status || 'Active';
    await conn.query(
      'UPDATE price_list SET code = ?, name = ?, valid_from = ?, valid_to = ?, products_count = ?, status = ? WHERE id = ?',
      [code, name, validFrom, validTo, productsCount, status, id]
    );
    conn.end();
    return toRecord({ id: parseInt(id, 10), code, name, valid_from: validFrom, valid_to: validTo, products_count: productsCount, status });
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
    const [result] = await conn.query('DELETE FROM price_list WHERE id = ?', [id]);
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
