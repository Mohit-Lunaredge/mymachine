import { getConnection } from '../config/db.js';

function toRecord(row) {
  if (!row) return null;
  return {
    id: row.id,
    woNumber: row.wo_number,
    vesselId: row.vessel_id,
    componentId: row.component_id,
    maintenanceJobId: row.maintenance_job_id,
    assignedToId: row.assigned_to_id,
    priority: row.priority || 'Normal',
    status: row.status || 'Pending',
    scheduledDate: row.scheduled_date,
    completedAt: row.completed_at,
    jobInstructions: row.job_instructions,
    completionReport: row.completion_report,
    vessel: row.vessel_name ? { id: row.vessel_id, name: row.vessel_name } : null,
    component: row.component_name ? { id: row.component_id, name: row.component_name } : null,
    maintenanceJob: row.job_name ? { id: row.maintenance_job_id, name: row.job_name } : null,
    assignedTo: row.assigned_name ? { id: row.assigned_to_id, name: row.assigned_name } : null,
  };
}

export async function getAll() {
  try {
    const conn = await getConnection();
    const sql = `
      SELECT wo.*,
        v.name as vessel_name,
        c.name as component_name,
        m.name as job_name,
        u.name as assigned_name
      FROM pms_work_order wo
      LEFT JOIN vessel v ON wo.vessel_id = v.id
      LEFT JOIN pms_component c ON wo.component_id = c.id
      LEFT JOIN pms_maintenance_job m ON wo.maintenance_job_id = m.id
      LEFT JOIN pms_user u ON wo.assigned_to_id = u.id
      WHERE wo.deleted_at IS NULL
      ORDER BY wo.created_at DESC
    `;
    const [rows] = await conn.query(sql);
    conn.end();
    return (rows || []).map(toRecord);
  } catch (error) {
    console.error('[workOrderStore] getAll:', error.message);
    return [];
  }
}

export async function create(data) {
  try {
    const conn = await getConnection();
    const woNumber = data.woNumber || `WO-${Date.now()}`;
    const [result] = await conn.query(
      `INSERT INTO pms_work_order (wo_number, vessel_id, component_id, maintenance_job_id, assigned_to_id, priority, status, scheduled_date, job_instructions)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        woNumber,
        data.vesselId ?? data.vessel_id,
        data.componentId ?? data.component_id ?? null,
        data.maintenanceJobId ?? data.maintenance_job_id ?? null,
        data.assignedToId ?? data.assigned_to_id ?? null,
        data.priority ?? data.priority ?? 'Normal',
        data.status ?? data.status ?? 'Pending',
        data.scheduledDate ?? data.scheduled_date ?? null,
        data.jobInstructions ?? data.job_instructions ?? null,
      ]
    );
    conn.end();
    return getById(result.insertId);
  } catch (error) {
    console.error('[workOrderStore] create:', error.message);
    return null;
  }
}

async function getById(id) {
  try {
    const conn = await getConnection();
    const [[row]] = await conn.query(`
      SELECT wo.*,
        v.name as vessel_name,
        c.name as component_name,
        m.name as job_name,
        u.name as assigned_name
      FROM pms_work_order wo
      LEFT JOIN vessel v ON wo.vessel_id = v.id
      LEFT JOIN pms_component c ON wo.component_id = c.id
      LEFT JOIN pms_maintenance_job m ON wo.maintenance_job_id = m.id
      LEFT JOIN pms_user u ON wo.assigned_to_id = u.id
      WHERE wo.id = ? AND wo.deleted_at IS NULL
    `, [id]);
    conn.end();
    return toRecord(row);
  } catch (error) {
    return null;
  }
}
