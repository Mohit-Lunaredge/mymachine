import { getConnection } from '../config/db.js';

function toRecord(row) {
  if (!row) return null;
  const currentStock = row.current_stock != null ? Number(row.current_stock) : 0;
  const minStock = row.min_stock != null ? Number(row.min_stock) : 0;
  return {
    id: row.id,
    code: row.code,
    name: row.name,
    currentStock,
    minStock,
    unit: row.unit ?? 'PCS',
    location: row.location,
    vesselId: row.vessel_id,
    vessel: row.vessel_name ? { id: row.vessel_id, name: row.vessel_name } : null,
    isLowStock: minStock > 0 && currentStock <= minStock,
  };
}

export async function getAll(lowStock) {
  try {
    const conn = await getConnection();
    let sql = `
      SELECT sp.*, v.name as vessel_name
      FROM pms_spare_part sp
      LEFT JOIN vessel v ON sp.vessel_id = v.id
      WHERE sp.status = 'Active'
    `;
    if (lowStock === 'true') {
      sql += ' AND sp.current_stock <= sp.min_stock AND sp.min_stock > 0';
    }
    sql += ' ORDER BY sp.code';
    const [rows] = await conn.query(sql);
    conn.end();
    return (rows || []).map(toRecord);
  } catch (error) {
    console.error('[sparePartStore] getAll:', error.message);
    return [];
  }
}

export async function create(data) {
  try {
    const conn = await getConnection();
    const [result] = await conn.query(
      `INSERT INTO pms_spare_part (code, name, current_stock, min_stock, unit, location, vessel_id)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        data.code,
        data.name,
        data.currentStock ?? data.current_stock ?? 0,
        data.minStock ?? data.min_stock ?? 0,
        data.unit ?? data.unit ?? 'PCS',
        data.location ?? data.location ?? null,
        data.vesselId ?? data.vessel_id ?? null,
      ]
    );
    conn.end();
    return getById(result.insertId);
  } catch (error) {
    console.error('[sparePartStore] create:', error.message);
    return null;
  }
}

async function getById(id) {
  try {
    const conn = await getConnection();
    const [[row]] = await conn.query(`
      SELECT sp.*, v.name as vessel_name
      FROM pms_spare_part sp
      LEFT JOIN vessel v ON sp.vessel_id = v.id
      WHERE sp.id = ?
    `, [id]);
    conn.end();
    return toRecord(row);
  } catch (error) {
    return null;
  }
}
