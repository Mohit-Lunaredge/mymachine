import { getConnection } from '../config/db.js';

let memoryStore = [];
let nextId = 1;
let useMemory = false;

function toRecord(row) {
  if (!row) return null;
  return {
    id: row.id,
    code: row.code || '',
    name: row.asset_name || row.name || '',
    category: row.category_name || '',
    location: row.location_name || row.location || '',
    location_id: row.location_id,
    serialNo: row.serial_no || row.serialNo || '',
    purchaseDate: row.purchase_date || row.purchaseDate || '',
    purchaseInvoice: row.purchase_invoice || row.purchaseInvoice || '',
    purchaseValue: parseFloat(row.purchase_value) ?? 0,
    currentValue: parseFloat(row.current_value) ?? 0,
    status: row.status || 'Active',
  };
}

export async function getAll() {
  try {
    const conn = await getConnection();
    const [rows] = await conn.query(`
      SELECT a.*, am.code, am.name as asset_name, c.name as category_name, l.name as location_name
      FROM asset a
      LEFT JOIN asset_master am ON a.asset_master_id = am.id
      LEFT JOIN category c ON am.category_id = c.id
      LEFT JOIN location l ON a.location_id = l.id
      ORDER BY a.id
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
    let masterId = data.asset_master_id ?? null;
    if ((data.code || data.asset_master_id) && !masterId) {
      const [m] = await conn.query('SELECT id FROM asset_master WHERE code = ? OR id = ? LIMIT 1', [data.code, data.asset_master_id]);
      if (m.length > 0) masterId = m[0].id;
    }
    let locationId = data.location_id ?? null;
    if (data.location && !locationId) {
      const [l] = await conn.query('SELECT id FROM location WHERE name = ? LIMIT 1', [data.location]);
      if (l.length > 0) locationId = l[0].id;
    }
    const serialNo = data.serialNo || data.serial_no || data.code + '-001' || '';
    const purchaseDate = data.purchaseDate || data.purchase_date || null;
    const purchaseInvoice = data.purchaseInvoice || data.purchase_invoice || '';
    const purchaseValue = data.purchaseValue ?? data.purchase_value ?? 0;
    const currentValue = data.currentValue ?? data.current_value ?? purchaseValue;
    const status = data.status || 'Active';
    const [result] = await conn.query(
      'INSERT INTO asset (asset_master_id, serial_no, location_id, purchase_date, purchase_invoice, purchase_value, current_value, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [masterId, serialNo, locationId, purchaseDate, purchaseInvoice, purchaseValue, currentValue, status]
    );
    let code = '', name = '', category = '', locationName = '';
    if (masterId) {
      const [[am]] = await conn.query('SELECT am.code, am.name, c.name as cat FROM asset_master am LEFT JOIN category c ON am.category_id = c.id WHERE am.id = ?', [masterId]);
      if (am) { code = am.code; name = am.name; category = am.cat || ''; }
    }
    if (locationId) {
      const [[loc]] = await conn.query('SELECT name FROM location WHERE id = ?', [locationId]);
      if (loc) locationName = loc.name;
    }
    conn.end();
    return toRecord({ id: result.insertId, code, name, category_name: category, location_name: locationName, serial_no: serialNo, purchase_date: purchaseDate, purchase_invoice: purchaseInvoice, purchase_value: purchaseValue, current_value: currentValue, status });
  } catch (error) {
    useMemory = true;
    const record = { id: nextId++, code: data.code || '', name: data.name || '', category: data.category || '', location: data.location || '', serialNo: data.serialNo || '', purchaseDate: data.purchaseDate || '', purchaseInvoice: data.purchaseInvoice || '', purchaseValue: data.purchaseValue ?? 0, currentValue: data.currentValue ?? 0, status: data.status || 'Active' };
    memoryStore.push(record);
    return record;
  }
}

export async function update(id, data) {
  try {
    const conn = await getConnection();
    let masterId = data.asset_master_id ?? null;
    if ((data.code || data.asset_master_id) && !masterId) {
      const [m] = await conn.query('SELECT id FROM asset_master WHERE code = ? OR id = ? LIMIT 1', [data.code, data.asset_master_id]);
      if (m.length > 0) masterId = m[0].id;
    }
    let locationId = data.location_id ?? null;
    if (data.location && !locationId) {
      const [l] = await conn.query('SELECT id FROM location WHERE name = ? LIMIT 1', [data.location]);
      if (l.length > 0) locationId = l[0].id;
    }
    const serialNo = data.serialNo || data.serial_no || '';
    const purchaseDate = data.purchaseDate || data.purchase_date || null;
    const purchaseInvoice = data.purchaseInvoice || data.purchase_invoice || '';
    const purchaseValue = data.purchaseValue ?? data.purchase_value ?? 0;
    const currentValue = data.currentValue ?? data.current_value ?? purchaseValue;
    const status = data.status || 'Active';
    await conn.query(
      'UPDATE asset SET asset_master_id = ?, serial_no = ?, location_id = ?, purchase_date = ?, purchase_invoice = ?, purchase_value = ?, current_value = ?, status = ? WHERE id = ?',
      [masterId, serialNo, locationId, purchaseDate, purchaseInvoice, purchaseValue, currentValue, status, id]
    );
    conn.end();
    return toRecord({ id: parseInt(id, 10), code: data.code, name: data.name, category_name: data.category, location_name: data.location, serial_no: serialNo, purchase_date: purchaseDate, purchase_invoice: purchaseInvoice, purchase_value: purchaseValue, current_value: currentValue, status });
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
    const [result] = await conn.query('DELETE FROM asset WHERE id = ?', [id]);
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
