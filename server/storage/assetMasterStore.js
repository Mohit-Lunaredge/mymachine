import { getConnection } from '../config/db.js';

let memoryStore = [];
let nextId = 1;
let useMemory = false;

function toRecord(row) {
  if (!row) return null;
  return {
    id: row.id,
    code: row.code || '',
    name: row.name || '',
    category: row.category_name || row.category || '',
    category_id: row.category_id,
    brand: row.brand || '',
    model: row.model || '',
    unit: row.unit_symbol || row.unit || '',
    unit_id: row.unit_id,
    hsnCode: row.hsn_code || row.hsnCode || '',
    hsn_code_id: row.hsn_code_id,
    status: row.status || 'Active',
  };
}

export async function getAll() {
  try {
    const conn = await getConnection();
    const [rows] = await conn.query(`
      SELECT am.*, c.name as category_name, u.symbol as unit_symbol, h.code as hsn_code
      FROM asset_master am
      LEFT JOIN category c ON am.category_id = c.id
      LEFT JOIN unit u ON am.unit_id = u.id
      LEFT JOIN hsn_code h ON am.hsn_code_id = h.id
      ORDER BY am.id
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
    let categoryId = data.category_id ?? null;
    if (data.category && !categoryId) {
      const [c] = await conn.query('SELECT id FROM category WHERE name = ? LIMIT 1', [data.category]);
      if (c.length > 0) categoryId = c[0].id;
    }
    let unitId = data.unit_id ?? null;
    if (data.unit && !unitId) {
      const [u] = await conn.query('SELECT id FROM unit WHERE symbol = ? OR name = ? LIMIT 1', [data.unit, data.unit]);
      if (u.length > 0) unitId = u[0].id;
    }
    let hsnCodeId = data.hsn_code_id ?? null;
    if (data.hsnCode && !hsnCodeId) {
      const [h] = await conn.query('SELECT id FROM hsn_code WHERE code = ? LIMIT 1', [data.hsnCode]);
      if (h.length > 0) hsnCodeId = h[0].id;
    }
    const code = data.code || '';
    const name = data.name || '';
    const brand = data.brand || '';
    const model = data.model || '';
    const status = data.status || 'Active';
    const [result] = await conn.query(
      'INSERT INTO asset_master (code, name, category_id, brand, model, unit_id, hsn_code_id, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [code, name, categoryId, brand, model, unitId, hsnCodeId, status]
    );
    conn.end();
    return toRecord({ id: result.insertId, code, name, category_id: categoryId, category_name: data.category, brand, model, unit_id: unitId, unit_symbol: data.unit, hsn_code_id: hsnCodeId, hsn_code: data.hsnCode, status });
  } catch (error) {
    useMemory = true;
    const record = { id: nextId++, code: data.code || '', name: data.name || '', category: data.category || '', brand: data.brand || '', model: data.model || '', unit: data.unit || '', hsnCode: data.hsnCode || '', status: data.status || 'Active' };
    memoryStore.push(record);
    return record;
  }
}

export async function update(id, data) {
  try {
    const conn = await getConnection();
    let categoryId = data.category_id ?? null;
    if (data.category && !categoryId) {
      const [c] = await conn.query('SELECT id FROM category WHERE name = ? LIMIT 1', [data.category]);
      if (c.length > 0) categoryId = c[0].id;
    }
    let unitId = data.unit_id ?? null;
    if (data.unit && !unitId) {
      const [u] = await conn.query('SELECT id FROM unit WHERE symbol = ? OR name = ? LIMIT 1', [data.unit, data.unit]);
      if (u.length > 0) unitId = u[0].id;
    }
    let hsnCodeId = data.hsn_code_id ?? null;
    if (data.hsnCode && !hsnCodeId) {
      const [h] = await conn.query('SELECT id FROM hsn_code WHERE code = ? LIMIT 1', [data.hsnCode]);
      if (h.length > 0) hsnCodeId = h[0].id;
    }
    const code = data.code || '';
    const name = data.name || '';
    const brand = data.brand || '';
    const model = data.model || '';
    const status = data.status || 'Active';
    await conn.query(
      'UPDATE asset_master SET code = ?, name = ?, category_id = ?, brand = ?, model = ?, unit_id = ?, hsn_code_id = ?, status = ? WHERE id = ?',
      [code, name, categoryId, brand, model, unitId, hsnCodeId, status, id]
    );
    conn.end();
    return toRecord({ id: parseInt(id, 10), code, name, category_id: categoryId, category_name: data.category, brand, model, unit_id: unitId, unit_symbol: data.unit, hsn_code_id: hsnCodeId, hsn_code: data.hsnCode, status });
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
    const [result] = await conn.query('DELETE FROM asset_master WHERE id = ?', [id]);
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
