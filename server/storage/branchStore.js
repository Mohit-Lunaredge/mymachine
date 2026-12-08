import { getConnection } from '../config/db.js';

let memoryStore = [];
let nextId = 1;
let useMemory = false;

function toRecord(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    code: row.code,
    company: row.company_name || row.company || '',
    location: row.location_name || row.location || '',
    manager: row.manager || '',
    status: row.status || 'Active',
  };
}

export async function getAll() {
  try {
    const conn = await getConnection();
    const [rows] = await conn.query(`
      SELECT b.*, c.name as company_name, l.name as location_name
      FROM branch b
      LEFT JOIN company c ON b.company_id = c.id
      LEFT JOIN location l ON b.location_id = l.id
      ORDER BY b.id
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
    const code = data.code;
    const companyName = data.company || '';
    const locationName = data.location || '';
    const manager = data.manager || '';
    const status = data.status || 'Active';

    let companyId = null;
    let locationId = null;
    if (companyName) {
      const [c] = await conn.query('SELECT id FROM company WHERE name = ? LIMIT 1', [companyName]);
      if (c.length > 0) companyId = c[0].id;
    }
    if (locationName) {
      const [l] = await conn.query('SELECT id FROM location WHERE name = ? LIMIT 1', [locationName]);
      if (l.length > 0) locationId = l[0].id;
    }

    const [result] = await conn.query(
      'INSERT INTO branch (name, code, company_id, location_id, manager, status) VALUES (?, ?, ?, ?, ?, ?)',
      [name, code, companyId, locationId, manager, status]
    );

    const [[cRow]] = companyId ? await conn.query('SELECT name FROM company WHERE id = ?', [companyId]) : [[]];
    const [[lRow]] = locationId ? await conn.query('SELECT name FROM location WHERE id = ?', [locationId]) : [[]];
    conn.end();

    return toRecord({
      id: result.insertId,
      name,
      code,
      company_name: cRow?.name || companyName,
      location_name: lRow?.name || locationName,
      manager,
      status,
    });
  } catch (error) {
    useMemory = true;
    const record = {
      id: nextId++,
      name: data.name,
      code: data.code,
      company: data.company || '',
      location: data.location || '',
      manager: data.manager || '',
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
    const code = data.code;
    const companyName = data.company || '';
    const locationName = data.location || '';
    const manager = data.manager || '';
    const status = data.status || 'Active';

    let companyId = null;
    let locationId = null;
    if (companyName) {
      const [c] = await conn.query('SELECT id FROM company WHERE name = ? LIMIT 1', [companyName]);
      if (c.length > 0) companyId = c[0].id;
    }
    if (locationName) {
      const [l] = await conn.query('SELECT id FROM location WHERE name = ? LIMIT 1', [locationName]);
      if (l.length > 0) locationId = l[0].id;
    }

    await conn.query(
      'UPDATE branch SET name = ?, code = ?, company_id = ?, location_id = ?, manager = ?, status = ? WHERE id = ?',
      [name, code, companyId, locationId, manager, status, id]
    );

    const [[cRow]] = companyId ? await conn.query('SELECT name FROM company WHERE id = ?', [companyId]) : [[]];
    const [[lRow]] = locationId ? await conn.query('SELECT name FROM location WHERE id = ?', [locationId]) : [[]];
    conn.end();

    return toRecord({
      id: parseInt(id, 10),
      name,
      code,
      company_name: cRow?.name || companyName,
      location_name: lRow?.name || locationName,
      manager,
      status,
    });
  } catch (error) {
    useMemory = true;
    const idx = memoryStore.findIndex((r) => r.id === parseInt(id, 10));
    if (idx >= 0) {
      memoryStore[idx] = {
        ...memoryStore[idx],
        name: data.name,
        code: data.code,
        company: data.company || '',
        location: data.location || '',
        manager: data.manager || '',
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
    const [result] = await conn.query('DELETE FROM branch WHERE id = ?', [id]);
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
