import { getConnection } from '../config/db.js';

function toRecord(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    imoNumber: row.imo_number,
    callSign: row.call_sign,
    flag: row.flag,
    vesselTypeId: row.vessel_type_id,
    vesselType: row.vessel_type_name ? { id: row.vessel_type_id, code: row.vessel_type_code, name: row.vessel_type_name } : null,
    buildYear: row.build_year,
    grossTonnage: row.gross_tonnage ? Number(row.gross_tonnage) : null,
    status: row.status || 'Active',
  };
}

export async function getAll() {
  try {
    const conn = await getConnection();
    const [rows] = await conn.query(`
      SELECT v.*, vt.code as vessel_type_code, vt.name as vessel_type_name
      FROM vessel v
      LEFT JOIN vessel_type vt ON v.vessel_type_id = vt.id
      WHERE v.deleted_at IS NULL
      ORDER BY v.name ASC
    `);
    conn.end();
    return rows.map(toRecord);
  } catch (error) {
    console.error('[vesselStore] getAll:', error.message);
    return [];
  }
}

export async function getById(id) {
  try {
    const conn = await getConnection();
    const [[row]] = await conn.query(`
      SELECT v.*, vt.code as vessel_type_code, vt.name as vessel_type_name
      FROM vessel v
      LEFT JOIN vessel_type vt ON v.vessel_type_id = vt.id
      WHERE v.id = ? AND v.deleted_at IS NULL
    `, [id]);
    conn.end();
    return toRecord(row);
  } catch (error) {
    console.error('[vesselStore] getById:', error.message);
    return null;
  }
}

export async function create(data) {
  try {
    const conn = await getConnection();
    const [result] = await conn.query(
      `INSERT INTO vessel (name, imo_number, call_sign, flag, vessel_type_id, build_year, gross_tonnage, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.name,
        data.imoNumber || null,
        data.callSign || null,
        data.flag || null,
        data.vesselTypeId || null,
        data.buildYear || null,
        data.grossTonnage || null,
        data.status || 'Active',
      ]
    );
    conn.end();
    const created = await getById(result.insertId);
    return created;
  } catch (error) {
    console.error('[vesselStore] create:', error.message);
    return null;
  }
}

export async function update(id, data) {
  try {
    const conn = await getConnection();
    const updates = [];
    const values = [];
    if (data.name !== undefined) { updates.push('name = ?'); values.push(data.name); }
    if (data.imoNumber !== undefined) { updates.push('imo_number = ?'); values.push(data.imoNumber); }
    if (data.callSign !== undefined) { updates.push('call_sign = ?'); values.push(data.callSign); }
    if (data.flag !== undefined) { updates.push('flag = ?'); values.push(data.flag); }
    if (data.vesselTypeId !== undefined) { updates.push('vessel_type_id = ?'); values.push(data.vesselTypeId); }
    if (data.buildYear !== undefined) { updates.push('build_year = ?'); values.push(data.buildYear); }
    if (data.grossTonnage !== undefined) { updates.push('gross_tonnage = ?'); values.push(data.grossTonnage); }
    if (data.status !== undefined) { updates.push('status = ?'); values.push(data.status); }
    if (updates.length === 0) return getById(id);
    values.push(id);
    await conn.query(`UPDATE vessel SET ${updates.join(', ')} WHERE id = ?`, values);
    conn.end();
    return getById(id);
  } catch (error) {
    console.error('[vesselStore] update:', error.message);
    return null;
  }
}

export async function remove(id) {
  try {
    const conn = await getConnection();
    await conn.query('UPDATE vessel SET deleted_at = NOW(), status = ? WHERE id = ?', ['Inactive', id]);
    conn.end();
    return true;
  } catch (error) {
    console.error('[vesselStore] remove:', error.message);
    return false;
  }
}
