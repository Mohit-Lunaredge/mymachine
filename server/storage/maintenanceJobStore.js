import { getConnection } from '../config/db.js';

function toRecord(row) {
  if (!row) return null;
  return {
    id: row.id,
    code: row.code,
    name: row.name,
    description: row.description,
    category: row.category,
    estimatedHours: row.estimated_hours ? Number(row.estimated_hours) : null,
    procedures: row.procedures,
    status: row.status || 'Active',
    _count: row.component_count !== undefined ? { components: row.component_count } : { components: 0 },
  };
}

export async function getAll() {
  try {
    const conn = await getConnection();
    const [rows] = await conn.query('SELECT * FROM pms_maintenance_job ORDER BY code');
    conn.end();
    return (rows || []).map((r) => toRecord({ ...r, component_count: 0 }));
  } catch (error) {
    console.error('[maintenanceJobStore] getAll:', error.message);
    return [];
  }
}

export async function create(data) {
  try {
    const conn = await getConnection();
    const [result] = await conn.query(
      `INSERT INTO pms_maintenance_job (code, name, description, category, estimated_hours, procedures, status)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        data.code,
        data.name,
        data.description || null,
        data.category || null,
        data.estimatedHours ?? data.estimated_hours ?? null,
        data.procedures || null,
        data.status || 'Active',
      ]
    );
    conn.end();
    return getById(result.insertId);
  } catch (error) {
    console.error('[maintenanceJobStore] create:', error.message);
    return null;
  }
}

async function getById(id) {
  try {
    const conn = await getConnection();
    const [[row]] = await conn.query('SELECT * FROM pms_maintenance_job WHERE id = ?', [id]);
    conn.end();
    return toRecord(row ? { ...row, component_count: 0 } : null);
  } catch (error) {
    return null;
  }
}
