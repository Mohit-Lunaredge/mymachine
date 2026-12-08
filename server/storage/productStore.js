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
    category_id: row.category_id,
    category: row.category_name || row.category || '',
    unit_id: row.unit_id,
    unit: row.unit_name || row.unit || '',
    hsn_code_id: row.hsn_code_id,
    hsnCode: row.hsn_code || row.hsnCode || '',
    price: parseFloat(row.price) ?? 0,
    status: row.status || 'Active',
  };
}

export async function getAll() {
  try {
    const conn = await getConnection();
    const [rows] = await conn.query(`
      SELECT p.*, c.name as category_name, u.name as unit_name, h.code as hsn_code
      FROM product p
      LEFT JOIN category c ON p.category_id = c.id
      LEFT JOIN unit u ON p.unit_id = u.id
      LEFT JOIN hsn_code h ON p.hsn_code_id = h.id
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
    const code = data.code;
    const name = data.name;
    let categoryId = data.category_id ?? null;
    let unitId = data.unit_id ?? null;
    let hsnCodeId = data.hsn_code_id ?? null;
    if (data.category && !categoryId) {
      const [c] = await conn.query('SELECT id FROM category WHERE name = ? LIMIT 1', [data.category]);
      if (c.length > 0) categoryId = c[0].id;
    }
    if (data.unit && !unitId) {
      const [u] = await conn.query('SELECT id FROM unit WHERE name = ? OR symbol = ? LIMIT 1', [data.unit, data.unit]);
      if (u.length > 0) unitId = u[0].id;
    }
    if (data.hsnCode && !hsnCodeId) {
      const [h] = await conn.query('SELECT id FROM hsn_code WHERE code = ? LIMIT 1', [data.hsnCode]);
      if (h.length > 0) hsnCodeId = h[0].id;
    }
    const price = data.price ?? 0;
    const status = data.status || 'Active';
    const [result] = await conn.query(
      'INSERT INTO product (code, name, category_id, unit_id, hsn_code_id, price, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [code, name, categoryId, unitId, hsnCodeId, price, status]
    );
    conn.end();
    return toRecord({ id: result.insertId, code, name, category_id: categoryId, category_name: data.category, unit_id: unitId, unit_name: data.unit, hsn_code_id: hsnCodeId, hsn_code: data.hsnCode, price, status });
  } catch (error) {
    useMemory = true;
    const record = { id: nextId++, code: data.code, name: data.name, category: data.category || '', unit: data.unit || '', hsnCode: data.hsnCode || '', price: data.price ?? 0, status: data.status || 'Active' };
    memoryStore.push(record);
    return record;
  }
}

export async function update(id, data) {
  try {
    const conn = await getConnection();
    const code = data.code;
    const name = data.name;
    let categoryId = data.category_id ?? null;
    let unitId = data.unit_id ?? null;
    let hsnCodeId = data.hsn_code_id ?? null;
    if (data.category && !categoryId) {
      const [c] = await conn.query('SELECT id FROM category WHERE name = ? LIMIT 1', [data.category]);
      if (c.length > 0) categoryId = c[0].id;
    }
    if (data.unit && !unitId) {
      const [u] = await conn.query('SELECT id FROM unit WHERE name = ? OR symbol = ? LIMIT 1', [data.unit, data.unit]);
      if (u.length > 0) unitId = u[0].id;
    }
    if (data.hsnCode && !hsnCodeId) {
      const [h] = await conn.query('SELECT id FROM hsn_code WHERE code = ? LIMIT 1', [data.hsnCode]);
      if (h.length > 0) hsnCodeId = h[0].id;
    }
    const price = data.price ?? 0;
    const status = data.status || 'Active';
    await conn.query(
      'UPDATE product SET code = ?, name = ?, category_id = ?, unit_id = ?, hsn_code_id = ?, price = ?, status = ? WHERE id = ?',
      [code, name, categoryId, unitId, hsnCodeId, price, status, id]
    );
    conn.end();
    return toRecord({ id: parseInt(id, 10), code, name, category_id: categoryId, category_name: data.category, unit_id: unitId, unit_name: data.unit, hsn_code_id: hsnCodeId, hsn_code: data.hsnCode, price, status });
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
    const [result] = await conn.query('DELETE FROM product WHERE id = ?', [id]);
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
