import { getConnection } from '../config/db.js';

let memoryStore = [];
let nextId = 1;
let useMemory = false;

function toRecord(row) {
  if (!row) return null;
  return {
    id: row.id,
    invoice: row.invoice || '',
    assetName: row.asset_name || row.assetName || '',
    customer: row.customer_name || row.customer || '',
    customer_id: row.customer_id,
    date: row.date || '',
    dueDate: row.due_date || row.dueDate || '',
    qty: row.qty ?? 1,
    rate: parseFloat(row.rate) ?? 0,
    amount: parseFloat(row.amount) ?? 0,
    remark: row.remark || '',
    status: row.status || 'Pending',
  };
}

export async function getAll() {
  try {
    const conn = await getConnection();
    const [rows] = await conn.query(`
      SELECT a.*, c.name as customer_name FROM asset_out a
      LEFT JOIN customer c ON a.customer_id = c.id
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
    const invoice = data.invoice || '';
    const assetName = data.assetName || data.asset_name || '';
    let customerId = data.customer_id ?? null;
    if (data.customer && !customerId) {
      const [c] = await conn.query('SELECT id FROM customer WHERE name = ? LIMIT 1', [data.customer]);
      if (c.length > 0) customerId = c[0].id;
    }
    const date = data.date || null;
    const dueDate = data.dueDate || data.due_date || null;
    const qty = data.qty ?? 1;
    const rate = data.rate ?? 0;
    const amount = data.amount ?? (qty * rate);
    const remark = data.remark || '';
    const status = data.status || 'Pending';
    const [result] = await conn.query(
      'INSERT INTO asset_out (invoice, asset_name, customer_id, date, due_date, qty, rate, amount, remark, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [invoice, assetName, customerId, date, dueDate, qty, rate, amount, remark, status]
    );
    let customerName = data.customer || '';
    if (customerId) {
      const [[c]] = await conn.query('SELECT name FROM customer WHERE id = ?', [customerId]);
      if (c) customerName = c.name;
    }
    conn.end();
    return toRecord({ id: result.insertId, invoice, asset_name: assetName, customer_id: customerId, customer_name: customerName, date, due_date: dueDate, qty, rate, amount, remark, status });
  } catch (error) {
    useMemory = true;
    const record = { id: nextId++, invoice: data.invoice || '', assetName: data.assetName || '', customer: data.customer || '', date: data.date || '', dueDate: data.dueDate || '', qty: data.qty ?? 1, rate: data.rate ?? 0, amount: data.amount ?? 0, remark: data.remark || '', status: data.status || 'Pending' };
    memoryStore.push(record);
    return record;
  }
}

export async function update(id, data) {
  try {
    const conn = await getConnection();
    const invoice = data.invoice || '';
    const assetName = data.assetName || data.asset_name || '';
    let customerId = data.customer_id ?? null;
    if (data.customer && !customerId) {
      const [c] = await conn.query('SELECT id FROM customer WHERE name = ? LIMIT 1', [data.customer]);
      if (c.length > 0) customerId = c[0].id;
    }
    const date = data.date || null;
    const dueDate = data.dueDate || data.due_date || null;
    const qty = data.qty ?? 1;
    const rate = data.rate ?? 0;
    const amount = data.amount ?? (qty * rate);
    const remark = data.remark || '';
    const status = data.status || 'Pending';
    await conn.query(
      'UPDATE asset_out SET invoice = ?, asset_name = ?, customer_id = ?, date = ?, due_date = ?, qty = ?, rate = ?, amount = ?, remark = ?, status = ? WHERE id = ?',
      [invoice, assetName, customerId, date, dueDate, qty, rate, amount, remark, status, id]
    );
    conn.end();
    return toRecord({ id: parseInt(id, 10), invoice, asset_name: assetName, customer_id: customerId, customer_name: data.customer, date, due_date: dueDate, qty, rate, amount, remark, status });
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
    const [result] = await conn.query('DELETE FROM asset_out WHERE id = ?', [id]);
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
