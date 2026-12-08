/**
 * Currency storage - uses MySQL when available, falls back to in-memory when not
 */

import { getConnection } from '../config/db.js';

let memoryStore = [];
let nextId = 1;
let useMemory = false;

function checkDbAvailable() {
  return !useMemory;
}

export async function getAll() {
  try {
    const conn = await getConnection();
    const [rows] = await conn.query('SELECT * FROM currency ORDER BY id');
    conn.end();
    return rows;
  } catch (error) {
    useMemory = true;
    return [...memoryStore];
  }
}

export async function getById(id) {
  try {
    const conn = await getConnection();
    const [rows] = await conn.query('SELECT * FROM currency WHERE id = ?', [id]);
    conn.end();
    return rows[0] || null;
  } catch (error) {
    useMemory = true;
    return memoryStore.find((r) => r.id === parseInt(id, 10)) || null;
  }
}

export async function create(data) {
  try {
    const conn = await getConnection();
    const { code, name, symbol, rate = 1, status = 'Active' } = data;
    const [result] = await conn.query(
      'INSERT INTO currency (code, name, symbol, rate, status) VALUES (?, ?, ?, ?, ?)',
      [code, name, symbol, rate, status]
    );
    conn.end();
    return { id: result.insertId, code, name, symbol, rate, status };
  } catch (error) {
    useMemory = true;
    const record = {
      id: nextId++,
      code: data.code,
      name: data.name,
      symbol: data.symbol,
      rate: data.rate ?? 1,
      status: data.status ?? 'Active',
    };
    memoryStore.push(record);
    return record;
  }
}

export async function update(id, data) {
  try {
    const conn = await getConnection();
    const { code, name, symbol, rate, status } = data;
    await conn.query(
      'UPDATE currency SET code = ?, name = ?, symbol = ?, rate = ?, status = ? WHERE id = ?',
      [code, name, symbol, rate, status, id]
    );
    conn.end();
    return { id, ...data };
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
    const [result] = await conn.query('DELETE FROM currency WHERE id = ?', [id]);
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

export function getStore() {
  return memoryStore;
}

export async function updateAllRates(rates) {
  try {
    const conn = await getConnection();
    const [rows] = await conn.query('SELECT id, code FROM currency');
    let updated = 0;
    for (const row of rows) {
      if (rates[row.code] != null) {
        await conn.query('UPDATE currency SET rate = ? WHERE id = ?', [rates[row.code], row.id]);
        updated++;
      }
    }
    conn.end();
    return { updated };
  } catch (error) {
    useMemory = true;
    let updated = 0;
    for (const record of memoryStore) {
      if (rates[record.code] != null) {
        record.rate = rates[record.code];
        updated++;
      }
    }
    return { updated };
  }
}
