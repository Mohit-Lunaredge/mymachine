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
    country: row.country_name || row.country || 'India',
    status: row.status || 'Active',
  };
}

export async function getAll() {
  try {
    const conn = await getConnection();
    const [rows] = await conn.query(
      'SELECT s.*, c.name as country_name FROM state s LEFT JOIN country c ON s.country_id = c.id ORDER BY s.id'
    );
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
    const countryName = data.country || 'India';
    const status = data.status || 'Active';

    let countryId = null;
    const [countries] = await conn.query('SELECT id FROM country WHERE name = ? LIMIT 1', [countryName]);
    if (countries.length > 0) countryId = countries[0].id;

    const [result] = await conn.query(
      'INSERT INTO state (code, name, country_id, status) VALUES (?, ?, ?, ?)',
      [code, name, countryId, status]
    );
    conn.end();
    return toRecord({ id: result.insertId, code, name, country_name: countryName, status });
  } catch (error) {
    useMemory = true;
    const record = {
      id: nextId++,
      code: data.code,
      name: data.name,
      country: data.country || 'India',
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
    const countryName = data.country || 'India';
    const status = data.status || 'Active';

    let countryId = null;
    const [countries] = await conn.query('SELECT id FROM country WHERE name = ? LIMIT 1', [countryName]);
    if (countries.length > 0) countryId = countries[0].id;

    await conn.query(
      'UPDATE state SET code = ?, name = ?, country_id = ?, status = ? WHERE id = ?',
      [code, name, countryId, status, id]
    );
    conn.end();
    return toRecord({ id: parseInt(id, 10), code, name, country_name: countryName, status });
  } catch (error) {
    useMemory = true;
    const idx = memoryStore.findIndex((r) => r.id === parseInt(id, 10));
    if (idx >= 0) {
      memoryStore[idx] = { ...memoryStore[idx], ...data, country: data.country || 'India', status: data.status || 'Active' };
      return memoryStore[idx];
    }
    return null;
  }
}

export async function remove(id) {
  try {
    const conn = await getConnection();
    const [result] = await conn.query('DELETE FROM state WHERE id = ?', [id]);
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
