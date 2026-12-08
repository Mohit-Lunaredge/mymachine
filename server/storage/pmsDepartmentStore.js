import { getConnection } from '../config/db.js';

export async function getByVesselId(vesselId) {
  try {
    const conn = await getConnection();
    const [rows] = await conn.query(
      'SELECT id, vessel_id, name, code, description, status FROM pms_department WHERE vessel_id = ? ORDER BY name',
      [vesselId]
    );
    conn.end();
    return rows.map((r) => ({ id: r.id, vesselId: r.vessel_id, name: r.name, code: r.code, description: r.description, status: r.status }));
  } catch (error) {
    console.error('[pmsDepartmentStore] getByVesselId:', error.message);
    return [];
  }
}
