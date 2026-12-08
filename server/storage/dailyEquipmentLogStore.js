import { getConnection } from '../config/db.js';

function toRecord(row) {
  if (!row) return null;
  return {
    id: row.id,
    company: row.company || '',
    mobDate: row.mob_date || '',
    project: row.project || '',
    location: row.location || '',
    logDate: row.log_date || '',
    vendorName: row.vendor_name || '',
    equipmentType: row.equipment_type || '',
    equipmentIdNo: row.equipment_id_no || '',
    runningHrsAgreement: parseFloat(row.running_hrs_agreement) || 0,
    totalManpower: row.total_manpower ?? 0,
    operatorName: row.operator_name || '',
    fieldEngineerName: row.field_engineer_name || '',
    clientName: row.client_name || '',
    remarks: row.remarks || '',
    status: row.status || 'Active',
  };
}

export async function getAll() {
  try {
    const conn = await getConnection();
    const [rows] = await conn.query('SELECT * FROM daily_equipment_log ORDER BY log_date DESC, id DESC');
    conn.end();
    return rows.map(toRecord);
  } catch (error) {
    console.error('[DailyEquipmentLog] list error:', error.message);
    return [];
  }
}

export async function create(data) {
  try {
    const conn = await getConnection();
    const [result] = await conn.query(
      `INSERT INTO daily_equipment_log (company, mob_date, project, location, log_date, vendor_name,
        equipment_type, equipment_id_no, running_hrs_agreement, total_manpower, operator_name,
        field_engineer_name, client_name, remarks, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.company || null, data.mobDate || null, data.project || null, data.location || null,
        data.logDate || null, data.vendorName || null, data.equipmentType || null, data.equipmentIdNo || null,
        data.runningHrsAgreement ?? 0, data.totalManpower ?? 0, data.operatorName || null,
        data.fieldEngineerName || null, data.clientName || null, data.remarks || null, data.status || 'Active',
      ]
    );
    conn.end();
    return toRecord({ id: result.insertId, ...data });
  } catch (error) {
    console.error('[DailyEquipmentLog] create error:', error.message);
    throw error;
  }
}

export async function update(id, data) {
  try {
    const conn = await getConnection();
    await conn.query(
      `UPDATE daily_equipment_log SET company=?, mob_date=?, project=?, location=?, log_date=?,
        vendor_name=?, equipment_type=?, equipment_id_no=?, running_hrs_agreement=?, total_manpower=?,
        operator_name=?, field_engineer_name=?, client_name=?, remarks=?, status=? WHERE id=?`,
      [
        data.company || null, data.mobDate || null, data.project || null, data.location || null,
        data.logDate || null, data.vendorName || null, data.equipmentType || null, data.equipmentIdNo || null,
        data.runningHrsAgreement ?? 0, data.totalManpower ?? 0, data.operatorName || null,
        data.fieldEngineerName || null, data.clientName || null, data.remarks || null, data.status || 'Active',
        id,
      ]
    );
    conn.end();
    return toRecord({ id: parseInt(id, 10), ...data });
  } catch (error) {
    console.error('[DailyEquipmentLog] update error:', error.message);
    throw error;
  }
}

export async function remove(id) {
  try {
    const conn = await getConnection();
    const [result] = await conn.query('DELETE FROM daily_equipment_log WHERE id = ?', [id]);
    conn.end();
    return result.affectedRows > 0;
  } catch (error) {
    console.error('[DailyEquipmentLog] delete error:', error.message);
    throw error;
  }
}
