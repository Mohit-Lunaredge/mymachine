import { getConnection } from '../config/db.js';

let memoryStore = [];
let nextId = 1;
let useMemory = false;

function toRecord(row) {
  if (!row) return null;
  return {
    id: row.id,
    refNo: row.ref_no || row.refNo || '',
    assetName: row.asset_name || row.assetName || '',
    fromLocation: row.from_location || row.fromLocation || '',
    toLocation: row.to_location || row.toLocation || '',
    fromPerson: row.from_person || row.fromPerson || '',
    toPerson: row.to_person || row.toPerson || '',
    transferDate: row.transfer_date || row.transferDate || '',
    status: row.status || 'Pending',
  };
}

export async function getAll() {
  try {
    const conn = await getConnection();
    const [rows] = await conn.query('SELECT * FROM hire_asset_transfer ORDER BY id');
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
    const refNo = data.refNo || data.ref_no || '';
    const assetName = data.assetName || data.asset_name || '';
    const fromLocation = data.fromLocation || data.from_location || '';
    const toLocation = data.toLocation || data.to_location || '';
    const fromPerson = data.fromPerson || data.from_person || '';
    const toPerson = data.toPerson || data.to_person || '';
    const transferDate = data.transferDate || data.transfer_date || null;
    const status = data.status || 'Pending';
    const [result] = await conn.query(
      'INSERT INTO hire_asset_transfer (ref_no, asset_name, from_location, to_location, from_person, to_person, transfer_date, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [refNo, assetName, fromLocation, toLocation, fromPerson, toPerson, transferDate, status]
    );
    conn.end();
    return toRecord({ id: result.insertId, ref_no: refNo, asset_name: assetName, from_location: fromLocation, to_location: toLocation, from_person: fromPerson, to_person: toPerson, transfer_date: transferDate, status });
  } catch (error) {
    useMemory = true;
    const record = { id: nextId++, refNo: data.refNo || '', assetName: data.assetName || '', fromLocation: data.fromLocation || '', toLocation: data.toLocation || '', fromPerson: data.fromPerson || '', toPerson: data.toPerson || '', transferDate: data.transferDate || '', status: data.status || 'Pending' };
    memoryStore.push(record);
    return record;
  }
}

export async function update(id, data) {
  try {
    const conn = await getConnection();
    const refNo = data.refNo || data.ref_no || '';
    const assetName = data.assetName || data.asset_name || '';
    const fromLocation = data.fromLocation || data.from_location || '';
    const toLocation = data.toLocation || data.to_location || '';
    const fromPerson = data.fromPerson || data.from_person || '';
    const toPerson = data.toPerson || data.to_person || '';
    const transferDate = data.transferDate || data.transfer_date || null;
    const status = data.status || 'Pending';
    await conn.query(
      'UPDATE hire_asset_transfer SET ref_no = ?, asset_name = ?, from_location = ?, to_location = ?, from_person = ?, to_person = ?, transfer_date = ?, status = ? WHERE id = ?',
      [refNo, assetName, fromLocation, toLocation, fromPerson, toPerson, transferDate, status, id]
    );
    conn.end();
    return toRecord({ id: parseInt(id, 10), ref_no: refNo, asset_name: assetName, from_location: fromLocation, to_location: toLocation, from_person: fromPerson, to_person: toPerson, transfer_date: transferDate, status });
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
    const [result] = await conn.query('DELETE FROM hire_asset_transfer WHERE id = ?', [id]);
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
