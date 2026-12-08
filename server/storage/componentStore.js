import { getConnection } from '../config/db.js';

function toRecord(row) {
  if (!row) return null;
  return {
    id: row.id,
    vesselId: row.vessel_id,
    departmentId: row.department_id,
    parentId: row.parent_id,
    name: row.name,
    code: row.code,
    componentType: row.component_type,
    manufacturer: row.manufacturer,
    model: row.model,
    serialNumber: row.serial_number,
    runningHours: row.running_hours ? Number(row.running_hours) : null,
    status: row.status || 'Active',
    vessel: row.vessel_name ? { id: row.vessel_id, name: row.vessel_name } : null,
    department: row.department_name ? { id: row.department_id, name: row.department_name } : null,
  };
}

export async function getAll(vesselId, departmentId, parentId) {
  try {
    const conn = await getConnection();
    let sql = `
      SELECT c.*, v.name as vessel_name, d.name as department_name
      FROM pms_component c
      LEFT JOIN vessel v ON c.vessel_id = v.id
      LEFT JOIN pms_department d ON c.department_id = d.id
      WHERE c.deleted_at IS NULL
    `;
    const params = [];
    if (vesselId) { sql += ' AND c.vessel_id = ?'; params.push(vesselId); }
    if (departmentId !== undefined) { sql += ' AND c.department_id <=> ?'; params.push(departmentId || null); }
    if (parentId !== undefined) { sql += ' AND c.parent_id <=> ?'; params.push(parentId || null); }
    sql += ' ORDER BY c.name ASC';
    const [rows] = await conn.query(sql, params);
    conn.end();
    return rows.map(toRecord);
  } catch (error) {
    console.error('[componentStore] getAll:', error.message);
    return [];
  }
}

export async function getTree(vesselId) {
  try {
    const conn = await getConnection();
    const [rows] = await conn.query(`
      SELECT c.*, v.name as vessel_name, d.name as department_name
      FROM pms_component c
      LEFT JOIN vessel v ON c.vessel_id = v.id
      LEFT JOIN pms_department d ON c.department_id = d.id
      WHERE c.deleted_at IS NULL AND c.vessel_id = ?
      ORDER BY c.parent_id, c.name
    `, [vesselId]);
    conn.end();
    const items = rows.map(toRecord);
    const buildTree = (parentId) =>
      items.filter((i) => (i.parentId || null) === (parentId || null)).map((item) => ({
        ...item,
        children: buildTree(item.id),
      }));
    return buildTree(null);
  } catch (error) {
    console.error('[componentStore] getTree:', error.message);
    return [];
  }
}

export async function create(data) {
  try {
    const conn = await getConnection();
    const [result] = await conn.query(
      `INSERT INTO pms_component (vessel_id, department_id, parent_id, name, code, component_type, manufacturer, model, serial_number, running_hours, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.vesselId,
        data.departmentId || null,
        data.parentId || null,
        data.name,
        data.code,
        data.componentType || null,
        data.manufacturer || null,
        data.model || null,
        data.serialNumber || null,
        data.runningHours || null,
        data.status || 'Active',
      ]
    );
    conn.end();
    return getById(result.insertId);
  } catch (error) {
    console.error('[componentStore] create:', error.message);
    return null;
  }
}

async function getById(id) {
  try {
    const conn = await getConnection();
    const [[row]] = await conn.query(`
      SELECT c.*, v.name as vessel_name, d.name as department_name
      FROM pms_component c
      LEFT JOIN vessel v ON c.vessel_id = v.id
      LEFT JOIN pms_department d ON c.department_id = d.id
      WHERE c.id = ? AND c.deleted_at IS NULL
    `, [id]);
    conn.end();
    return toRecord(row);
  } catch (error) {
    return null;
  }
}
