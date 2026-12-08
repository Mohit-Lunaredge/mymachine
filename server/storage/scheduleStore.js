import { getConnection } from '../config/db.js';

function toRecord(row) {
  if (!row) return null;
  return {
    id: row.id,
    componentId: row.component_id,
    maintenanceJobId: row.maintenance_job_id,
    vesselId: row.vessel_id,
    intervalType: row.interval_type,
    intervalValue: row.interval_value,
    lastDoneAt: row.last_done_at,
    lastDoneHours: row.last_done_hours ? Number(row.last_done_hours) : null,
    nextDueAt: row.next_due_at,
    nextDueHours: row.next_due_hours ? Number(row.next_due_hours) : null,
    isOverdue: !!row.is_overdue,
    status: row.status || 'Active',
    component: row.component_name ? { id: row.component_id, name: row.component_name } : null,
    maintenanceJob: row.job_name ? { id: row.maintenance_job_id, name: row.job_name } : null,
  };
}

export async function getAll(overdue, upcoming) {
  try {
    const conn = await getConnection();
    let sql = `
      SELECT s.*, c.name as component_name, m.name as job_name
      FROM pms_maintenance_schedule s
      LEFT JOIN pms_component c ON s.component_id = c.id
      LEFT JOIN pms_maintenance_job m ON s.maintenance_job_id = m.id
      WHERE s.deleted_at IS NULL
    `;
    if (overdue === 'true') sql += ' AND s.is_overdue = 1';
    if (upcoming === 'true') sql += ' AND s.next_due_at >= NOW() AND s.is_overdue = 0';
    sql += ' ORDER BY s.next_due_at ASC';
    const [rows] = await conn.query(sql);
    conn.end();
    return (rows || []).map(toRecord);
  } catch (error) {
    console.error('[scheduleStore] getAll:', error.message);
    return [];
  }
}

export async function create(data) {
  try {
    const conn = await getConnection();
    const lastDoneAt = data.lastDoneAt ? new Date(data.lastDoneAt) : null;
    const intervalValue = data.intervalValue ?? data.interval_value ?? 1;
    const intervalType = data.intervalType || data.interval_type || 'DAYS';
    let nextDueAt = null;
    if (lastDoneAt && intervalType === 'DAYS') {
      const d = new Date(lastDoneAt);
      d.setDate(d.getDate() + intervalValue);
      nextDueAt = d;
    } else if (intervalType === 'WEEKS' && lastDoneAt) {
      const d = new Date(lastDoneAt);
      d.setDate(d.getDate() + intervalValue * 7);
      nextDueAt = d;
    } else if (intervalType === 'MONTHS' && lastDoneAt) {
      const d = new Date(lastDoneAt);
      d.setMonth(d.getMonth() + intervalValue);
      nextDueAt = d;
    } else if (!lastDoneAt) {
      const d = new Date();
      d.setDate(d.getDate() + (intervalType === 'DAYS' ? intervalValue : intervalType === 'WEEKS' ? intervalValue * 7 : 30));
      nextDueAt = d;
    }
    const [result] = await conn.query(
      `INSERT INTO pms_maintenance_schedule (component_id, maintenance_job_id, vessel_id, interval_type, interval_value, last_done_at, last_done_hours, next_due_at, is_overdue, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, 'Active')`,
      [
        data.componentId ?? data.component_id,
        data.maintenanceJobId ?? data.maintenance_job_id,
        data.vesselId ?? data.vessel_id,
        intervalType,
        intervalValue,
        lastDoneAt,
        data.lastDoneHours ?? data.last_done_hours ?? null,
        nextDueAt || data.nextDueAt,
      ]
    );
    conn.end();
    return getById(result.insertId);
  } catch (error) {
    console.error('[scheduleStore] create:', error.message);
    return null;
  }
}

async function getById(id) {
  try {
    const conn = await getConnection();
    const [[row]] = await conn.query(`
      SELECT s.*, c.name as component_name, m.name as job_name
      FROM pms_maintenance_schedule s
      LEFT JOIN pms_component c ON s.component_id = c.id
      LEFT JOIN pms_maintenance_job m ON s.maintenance_job_id = m.id
      WHERE s.id = ? AND s.deleted_at IS NULL
    `, [id]);
    conn.end();
    return toRecord(row);
  } catch (error) {
    return null;
  }
}
