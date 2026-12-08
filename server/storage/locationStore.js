import { getConnection } from '../config/db.js';

let memoryStore = [];
let nextId = 1;
let useMemory = false;

function toRecord(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    address: row.address || '',
    city: row.city_name || row.city || '',
    pincode: row.pincode || '',
    status: row.status || 'Active',
  };
}

export async function getAll() {
  try {
    const conn = await getConnection();
    const [rows] = await conn.query(`
      SELECT l.*, c.name as city_name
      FROM location l
      LEFT JOIN city c ON l.city_id = c.id
      ORDER BY l.id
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
    const name = data.name;
    const address = data.address || '';
    const cityName = data.city || '';
    const pincode = data.pincode || '';
    const status = data.status || 'Active';

    let cityId = null;
    if (cityName) {
      const [cities] = await conn.query('SELECT id FROM city WHERE name = ? LIMIT 1', [cityName]);
      if (cities.length > 0) cityId = cities[0].id;
    }

    const [result] = await conn.query(
      'INSERT INTO location (name, address, city_id, pincode, status) VALUES (?, ?, ?, ?, ?)',
      [name, address, cityId, pincode, status]
    );

    let cityNameOut = cityName;
    if (cityId) {
      const [[row]] = await conn.query('SELECT name FROM city WHERE id = ?', [cityId]);
      if (row) cityNameOut = row.name;
    }
    conn.end();

    return toRecord({
      id: result.insertId,
      name,
      address,
      city_name: cityNameOut,
      pincode,
      status,
    });
  } catch (error) {
    useMemory = true;
    const record = {
      id: nextId++,
      name: data.name,
      address: data.address || '',
      city: data.city || '',
      pincode: data.pincode || '',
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
    const address = data.address || '';
    const cityName = data.city || '';
    const pincode = data.pincode || '';
    const status = data.status || 'Active';

    let cityId = null;
    if (cityName) {
      const [cities] = await conn.query('SELECT id FROM city WHERE name = ? LIMIT 1', [cityName]);
      if (cities.length > 0) cityId = cities[0].id;
    }

    await conn.query(
      'UPDATE location SET name = ?, address = ?, city_id = ?, pincode = ?, status = ? WHERE id = ?',
      [name, address, cityId, pincode, status, id]
    );

    let cityNameOut = cityName;
    if (cityId) {
      const [[c]] = await conn.query('SELECT name FROM city WHERE id = ?', [cityId]);
      if (c) cityNameOut = c.name;
    }
    conn.end();

    return toRecord({
      id: parseInt(id, 10),
      name,
      address,
      city_name: cityNameOut,
      pincode,
      status,
    });
  } catch (error) {
    useMemory = true;
    const idx = memoryStore.findIndex((r) => r.id === parseInt(id, 10));
    if (idx >= 0) {
      memoryStore[idx] = {
        ...memoryStore[idx],
        name: data.name,
        address: data.address || '',
        city: data.city || '',
        pincode: data.pincode || '',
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
    const [result] = await conn.query('DELETE FROM location WHERE id = ?', [id]);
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
