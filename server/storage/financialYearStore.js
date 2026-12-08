import { getConnection } from '../config/db.js';

let memoryStore = [];
let nextId = 1;
let useMemory = false;

function toRecord(row) {
  if (!row) return null;
  const startDate = row.start_date ? formatDate(row.start_date) : (row.startDate || '');
  const endDate = row.end_date ? formatDate(row.end_date) : (row.endDate || '');
  return {
    id: row.id,
    year: row.year,
    startDate,
    endDate,
    status: row.status || 'Active',
  };
}

function formatDate(d) {
  if (!d) return '';
  const date = new Date(d);
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
}

function parseDate(str) {
  if (!str) return null;
  if (str.includes('/')) {
    const [d, m, y] = str.split('/');
    return `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`;
  }
  return str;
}

export async function getAll() {
  try {
    const conn = await getConnection();
    const [rows] = await conn.query('SELECT * FROM financial_year ORDER BY id');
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
    const year = data.year;
    const startDate = parseDate(data.startDate) || data.start_date;
    const endDate = parseDate(data.endDate) || data.end_date;
    const status = data.status || 'Active';
    const [result] = await conn.query(
      'INSERT INTO financial_year (year, start_date, end_date, status) VALUES (?, ?, ?, ?)',
      [year, startDate, endDate, status]
    );
    conn.end();
    return toRecord({ id: result.insertId, year, start_date: startDate, end_date: endDate, status });
  } catch (error) {
    useMemory = true;
    const record = {
      id: nextId++,
      year: data.year,
      startDate: data.startDate || formatDate(data.start_date),
      endDate: data.endDate || formatDate(data.end_date),
      status: data.status || 'Active',
    };
    memoryStore.push(record);
    return record;
  }
}
