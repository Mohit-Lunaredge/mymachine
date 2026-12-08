import { getConnection } from '../config/db.js';

function toRecord(row) {
  if (!row) return null;
  return {
    id: row.id,
    componentId: row.component_id,
    workOrderId: row.work_order_id,
    maintenanceJobId: row.maintenance_job_id,
    performedById: row.performed_by_id,
    performedAt: row.performed_at,
    runningHours: row.running_hours ? Number(row.running_hours) : null,
    jobOutcome: row.job_outcome ?? 'Success',
    remarks: row.remarks,
    component: row.component_name ? { id: row.component_id, name: row.component_name } : null,
    workOrder: row.wo_number ? { id: row.work_order_id, woNumber: row.wo_number } : null,
    maintenanceJob: row.job_name ? { id: row.maintenance_job_id, name: row.job_name } : null,
    performedBy: row.performed_name ? { id: row.performed_by_id, name: row.performed_name } : null,
  };
}

export async function getAll(vesselId) {
  try {
    const conn = await getConnection();
    let sql = `
      SELECT mh.*,
        c.name as component_name,
        wo.wo_number,
        m.name as job_name,
        u.name as performed_name
      FROM pms_maintenance_history mh
      LEFT JOIN pms_component c ON mh.component_id = c.id
      LEFT JOIN pms_work_order wo ON mh.work_order_id = wo.id
      LEFT JOIN pms_maintenance_job m ON mh.maintenance_job_id = m.id
      LEFT JOIN pms_user u ON mh.performed_by_id = u.id
      WHERE 1=1
    `;
    const params = [];
    if (vesselId) {
      sql += ' AND c.vessel_id = ?';
      params.push(vesselId);
    }
    sql += ' ORDER BY mh.performed_at DESC';
    const [rows] = await conn.query(sql, params);
    conn.end();
    return (rows || []).map(toRecord);
  } catch (error) {
    console.error('[maintenanceHistoryStore] getAll:', error.message);
    return [];
  }
}

export async function create(data) {
  try {
    const conn = await getConnection();
    const performedAt = data.performedAt ? new Date(data.performedAt) : new Date();
    const [result] = await conn.query(
      `INSERT INTO pms_maintenance_history (component_id, work_order_id, maintenance_job_id, performed_by_id, performed_at, running_hours, job_outcome, remarks)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.componentId ?? data.component_id,
        data.workOrderId ?? data.work_order_id ?? null,
        data.maintenanceJobId ?? data.maintenance_job_id ?? null,
        data.performedById ?? data.performed_by_id ?? null,
        performedAt,
        data.runningHours ?? data.running_hours ?? null,
        data.jobOutcome ?? data.job_outcome ?? 'Success',
        data.remarks ?? data.remarks ?? null,
      ]
    );
    conn.end();
    return getById(result.insertId);
  } catch (error) {
    console.error('[maintenanceHistoryStore] create:', error.message);
    return null;
  }
}

async function getById(id) {
  try {
    const conn = await getConnection();
    const [[row]] = await conn.query(`
      SELECT mh.*,
        c.name as component_name,
        wo.wo_number,
        m.name as job_name,
        u.name as performed_name
      FROM pms_maintenance_history mh
      LEFT JOIN pms_component c ON mh.component_id = c.id
      LEFT JOIN pms_work_order wo ON mh.work_order_id = wo.id
      LEFT JOIN pms_maintenance_job m ON mh.maintenance_job_id = m.id
      LEFT JOIN pms_user u ON mh.performed_by_id = u.id
      WHERE mh.id = ?
    `, [id]);
    conn.end();
    return toRecord(row);
  } catch (error) {
    return null;
  }
}
