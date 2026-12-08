import { getConnection } from '../config/db.js';
import bcrypt from 'bcryptjs';

export async function findByEmail(email) {
  try {
    const conn = await getConnection();
    const [[row]] = await conn.query(
      `SELECT u.id, u.email, u.password_hash, u.name, u.role_id, u.is_active, r.code as role_code, r.name as role_name
       FROM pms_user u
       LEFT JOIN role r ON u.role_id = r.id
       WHERE u.email = ?`,
      [email]
    );
    conn.end();
    return row || null;
  } catch (error) {
    console.error('[authStore] findByEmail:', error.message);
    return null;
  }
}

export async function updateLastLogin(id) {
  try {
    const conn = await getConnection();
    await conn.query('UPDATE pms_user SET last_login_at = NOW() WHERE id = ?', [id]);
    conn.end();
  } catch (error) {
    console.error('[authStore] updateLastLogin:', error.message);
  }
}

export async function create(data) {
  try {
    const { email, password, name, roleCode = 'WORKER' } = data;
    const hash = await bcrypt.hash(password, 10);
    const conn = await getConnection();
    const [[role]] = await conn.query('SELECT id FROM role WHERE code = ?', [roleCode]);
    if (!role) {
      conn.end();
      return null;
    }
    const [result] = await conn.query(
      'INSERT INTO pms_user (email, password_hash, name, role_id) VALUES (?, ?, ?, ?)',
      [email, hash, name || email.split('@')[0], role.id]
    );
    conn.end();
    return { id: result.insertId, email, name: name || email.split('@')[0], role: { code: roleCode } };
  } catch (error) {
    console.error('[authStore] create:', error.message);
    return null;
  }
}
