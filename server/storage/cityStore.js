import { getConnection } from '../config/db.js';

// Fallback when DB unavailable and memoryStore empty - real Indian cities
const FALLBACK_CITIES = [
  { id: 1, name: 'Mumbai', state: 'Maharashtra', country: 'India', status: 'Active' },
  { id: 2, name: 'Delhi', state: 'Delhi', country: 'India', status: 'Active' },
  { id: 3, name: 'Bangalore', state: 'Karnataka', country: 'India', status: 'Active' },
  { id: 4, name: 'Hyderabad', state: 'Telangana', country: 'India', status: 'Active' },
  { id: 5, name: 'Ahmedabad', state: 'Gujarat', country: 'India', status: 'Active' },
  { id: 6, name: 'Chennai', state: 'Tamil Nadu', country: 'India', status: 'Active' },
  { id: 7, name: 'Kolkata', state: 'West Bengal', country: 'India', status: 'Active' },
  { id: 8, name: 'Pune', state: 'Maharashtra', country: 'India', status: 'Active' },
  { id: 9, name: 'Surat', state: 'Gujarat', country: 'India', status: 'Active' },
  { id: 10, name: 'Jaipur', state: 'Rajasthan', country: 'India', status: 'Active' },
];

let memoryStore = [];
let nextId = 11;
let useMemory = false;

function toRecord(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    state: row.state_name || row.state || '',
    country: row.country_name || row.country || 'India',
    status: row.status || 'Active',
  };
}

export async function getAll() {
  try {
    const conn = await getConnection();
    const [rows] = await conn.query(`
      SELECT c.*, s.name as state_name, co.name as country_name
      FROM city c
      LEFT JOIN state s ON c.state_id = s.id
      LEFT JOIN country co ON s.country_id = co.id
      ORDER BY c.id
    `);
    conn.end();
    return rows.map(toRecord);
  } catch (error) {
    useMemory = true;
    const list = memoryStore.length > 0 ? memoryStore : FALLBACK_CITIES;
    return list.map(toRecord);
  }
}

export async function create(data) {
  try {
    const conn = await getConnection();
    const name = data.name;
    const stateName = data.state || '';
    const status = data.status || 'Active';

    let stateId = null;
    if (stateName) {
      const [states] = await conn.query('SELECT id FROM state WHERE name = ? LIMIT 1', [stateName]);
      if (states.length > 0) stateId = states[0].id;
    }

    const [result] = await conn.query(
      'INSERT INTO city (name, state_id, status) VALUES (?, ?, ?)',
      [name, stateId, status]
    );

    let stateNameOut = stateName;
    let countryNameOut = 'India';
    if (stateId) {
      const [[row]] = await conn.query(
        'SELECT s.name as state_name, co.name as country_name FROM state s LEFT JOIN country co ON s.country_id = co.id WHERE s.id = ?',
        [stateId]
      );
      if (row) {
        stateNameOut = row.state_name || stateName;
        countryNameOut = row.country_name || 'India';
      }
    }
    conn.end();

    return toRecord({
      id: result.insertId,
      name,
      state_name: stateNameOut,
      country_name: countryNameOut,
      status,
    });
  } catch (error) {
    useMemory = true;
    const record = {
      id: nextId++,
      name: data.name,
      state: data.state || '',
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
    const name = data.name;
    const stateName = data.state || '';
    const status = data.status || 'Active';

    let stateId = null;
    if (stateName) {
      const [states] = await conn.query('SELECT id FROM state WHERE name = ? LIMIT 1', [stateName]);
      if (states.length > 0) stateId = states[0].id;
    }

    await conn.query(
      'UPDATE city SET name = ?, state_id = ?, status = ? WHERE id = ?',
      [name, stateId, status, id]
    );

    let stateNameOut = stateName;
    let countryNameOut = 'India';
    if (stateId) {
      const [[row]] = await conn.query(
        'SELECT s.name as state_name, co.name as country_name FROM state s LEFT JOIN country co ON s.country_id = co.id WHERE s.id = ?',
        [stateId]
      );
      if (row) {
        stateNameOut = row.state_name || stateName;
        countryNameOut = row.country_name || 'India';
      }
    }
    conn.end();

    return toRecord({
      id: parseInt(id, 10),
      name,
      state_name: stateNameOut,
      country_name: countryNameOut,
      status,
    });
  } catch (error) {
    useMemory = true;
    const idx = memoryStore.findIndex((r) => r.id === parseInt(id, 10));
    if (idx >= 0) {
      memoryStore[idx] = {
        ...memoryStore[idx],
        name: data.name,
        state: data.state || '',
        country: data.country || 'India',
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
    const [result] = await conn.query('DELETE FROM city WHERE id = ?', [id]);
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
