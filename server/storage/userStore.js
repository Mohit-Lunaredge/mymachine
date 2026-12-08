import { getConnection } from '../config/db.js';

function toRecord(row) {
  if (!row) return null;
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    isActive: !!row.is_active,
    lastLoginAt: row.last_login_at,
    role: row.role_name ? { id: row.role_id, name: row.role_name, code: row.role_code } : null,
    vessel: null,
  };
}

export async function getAll() {
  try {
    const conn = await getConnection();
    const [rows] = await conn.query(`
      SELECT u.id, u.email, u.name, u.is_active, u.last_login_at, u.role_id,
        r.name as role_name, r.code as role_code
      FROM pms_user u
      LEFT JOIN role r ON u.role_id = r.id
      ORDER BY u.name
    `);
    conn.end();
    return (rows || []).map(toRecord);
  } catch (error) {
    console.error('[userStore] getAll:', error.message);
    return [];
  }
}

export async function getRoles() {
  try {
    const conn = await getConnection();
    const [rows] = await conn.query('SELECT id, code, name FROM role ORDER BY id');
    conn.end();
    return rows || [];
  } catch (error) {
    console.error('[userStore] getRoles:', error.message);
    return [];
  }
}
