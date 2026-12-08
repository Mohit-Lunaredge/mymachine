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
    registrationNo: row.registration_no || row.registrationNo || '',
    gstin: row.gstin || '',
    status: row.status || 'Active',
  };
}

export async function getAll() {
  try {
    const conn = await getConnection();
    const [rows] = await conn.query('SELECT * FROM company ORDER BY id');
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
    const registrationNo = data.registrationNo || data.registration_no || '';
    const gstin = data.gstin || '';
    const status = data.status || 'Active';

    const [result] = await conn.query(
      'INSERT INTO company (name, code, registration_no, gstin, status) VALUES (?, ?, ?, ?, ?)',
      [name, code, registrationNo, gstin, status]
    );
    conn.end();

    return toRecord({
      id: result.insertId,
      name,
      code,
      registration_no: registrationNo,
      gstin,
      status,
    });
  } catch (error) {
    useMemory = true;
    const record = {
      id: nextId++,
      name: data.name,
      code: data.code,
      registrationNo: data.registrationNo || '',
      gstin: data.gstin || '',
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
    const registrationNo = data.registrationNo || data.registration_no || '';
    const gstin = data.gstin || '';
    const status = data.status || 'Active';

    await conn.query(
      'UPDATE company SET name = ?, code = ?, registration_no = ?, gstin = ?, status = ? WHERE id = ?',
      [name, code, registrationNo, gstin, status, id]
    );
    conn.end();

    return toRecord({
      id: parseInt(id, 10),
      name,
      code,
      registration_no: registrationNo,
      gstin,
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
        registrationNo: data.registrationNo || '',
        gstin: data.gstin || '',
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
    const [result] = await conn.query('DELETE FROM company WHERE id = ?', [id]);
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
