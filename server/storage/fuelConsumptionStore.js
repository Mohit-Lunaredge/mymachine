import { getConnection } from '../config/db.js';

function toRecord(row) {
  if (!row) return null;
  return {
    id: row.id,
    recordDate: row.record_date || '',
    equipmentVesselName: row.equipment_vessel_name || '',
    robTodayLtr: parseFloat(row.rob_today_ltr) ?? 0,
    dailyConsumptionLtr: parseFloat(row.daily_consumption_ltr) ?? 0,
    runningHrsPerDay: parseFloat(row.running_hrs_per_day) ?? 0,
    qtyReceivedLtr: parseFloat(row.qty_received_ltr) ?? 0,
    receivedFromVessel: row.received_from_vessel || '',
    qtyTransferredLtr: parseFloat(row.qty_transferred_ltr) ?? 0,
    deliveredToVessel: row.delivered_to_vessel || '',
    organizationName: row.organization_name || '',
    remarks: row.remarks || '',
    reportMonth: row.report_month || '',
    validatedBy: row.validated_by || '',
    status: row.status || 'Active',
  };
}

export async function getAll() {
  try {
    const conn = await getConnection();
    const [rows] = await conn.query('SELECT * FROM fuel_consumption_record ORDER BY record_date DESC, id DESC');
    conn.end();
    return rows.map(toRecord);
  } catch (error) {
    console.error('[FuelConsumption] list error:', error.message);
    return [];
  }
}

export async function create(data) {
  try {
    const conn = await getConnection();
    const [result] = await conn.query(
      `INSERT INTO fuel_consumption_record (record_date, equipment_vessel_name, rob_today_ltr,
        daily_consumption_ltr, running_hrs_per_day, qty_received_ltr, received_from_vessel,
        qty_transferred_ltr, delivered_to_vessel, organization_name, remarks, report_month,
        validated_by, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.recordDate || null, data.equipmentVesselName || null, data.robTodayLtr ?? 0,
        data.dailyConsumptionLtr ?? 0, data.runningHrsPerDay ?? 0, data.qtyReceivedLtr ?? 0,
        data.receivedFromVessel || null, data.qtyTransferredLtr ?? 0, data.deliveredToVessel || null,
        data.organizationName || null, data.remarks || null, data.reportMonth || null,
        data.validatedBy || null, data.status || 'Active',
      ]
    );
    conn.end();
    return toRecord({ id: result.insertId, ...data });
  } catch (error) {
    console.error('[FuelConsumption] create error:', error.message);
    throw error;
  }
}

export async function update(id, data) {
  try {
    const conn = await getConnection();
    await conn.query(
      `UPDATE fuel_consumption_record SET record_date=?, equipment_vessel_name=?, rob_today_ltr=?,
        daily_consumption_ltr=?, running_hrs_per_day=?, qty_received_ltr=?, received_from_vessel=?,
        qty_transferred_ltr=?, delivered_to_vessel=?, organization_name=?, remarks=?, report_month=?,
        validated_by=?, status=? WHERE id=?`,
      [
        data.recordDate || null, data.equipmentVesselName || null, data.robTodayLtr ?? 0,
        data.dailyConsumptionLtr ?? 0, data.runningHrsPerDay ?? 0, data.qtyReceivedLtr ?? 0,
        data.receivedFromVessel || null, data.qtyTransferredLtr ?? 0, data.deliveredToVessel || null,
        data.organizationName || null, data.remarks || null, data.reportMonth || null,
        data.validatedBy || null, data.status || 'Active', id,
      ]
    );
    conn.end();
    return toRecord({ id: parseInt(id, 10), ...data });
  } catch (error) {
    console.error('[FuelConsumption] update error:', error.message);
    throw error;
  }
}

export async function remove(id) {
  try {
    const conn = await getConnection();
    const [result] = await conn.query('DELETE FROM fuel_consumption_record WHERE id = ?', [id]);
    conn.end();
    return result.affectedRows > 0;
  } catch (error) {
    console.error('[FuelConsumption] delete error:', error.message);
    throw error;
  }
}
