/**
 * Seed departments - ensures real department data with proper branch links
 * Run: npm run db:seed:departments
 */

import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: join(__dirname, '..', '.env') });

const DB_NAME = process.env.DB_NAME || 'meka_asset_management';

const DEPARTMENTS = [
  ['Finance', 'FIN', 'Mumbai Branch', 'Vikram Singh', 25],
  ['Human Resources', 'HR', 'Mumbai Branch', 'Anita Desai', 15],
  ['Operations', 'OPS', 'Mumbai Branch', 'Ramesh Iyer', 50],
  ['Sales & Marketing', 'S&M', 'Delhi Branch', 'Kavita Mehta', 30],
  ['IT & Technology', 'IT', 'Bangalore Branch', 'Arjun Nair', 40],
  ['Procurement', 'PROC', 'Pune Branch', 'Sunil Joshi', 20],
];

async function seedDepartments() {
  let connection;
  try {
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '3306', 10),
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: DB_NAME,
    });

    const [branches] = await connection.query('SELECT id, name FROM branch');
    const branchMap = Object.fromEntries(branches.map((b) => [b.name, b.id]));

    let added = 0;
    for (const [name, code, branchName, head, employees] of DEPARTMENTS) {
      const [existing] = await connection.query('SELECT id FROM department WHERE name = ? AND code = ?', [name, code]);
      if (existing.length === 0) {
        const branchId = branchMap[branchName] || null;
        await connection.query(
          'INSERT INTO department (name, code, branch_id, head, employees, status) VALUES (?, ?, ?, ?, ?, ?)',
          [name, code, branchId, head, employees, 'Active']
        );
        added++;
      }
    }

    // Update existing departments with null branch_id to link to correct branch
    const [nullBranchDepts] = await connection.query('SELECT id, name FROM department WHERE branch_id IS NULL');
    for (const dept of nullBranchDepts) {
      const match = DEPARTMENTS.find(([n]) => n === dept.name);
      if (match) {
        const branchId = branchMap[match[2]] || null;
        if (branchId) {
          await connection.query('UPDATE department SET branch_id = ? WHERE id = ?', [branchId, dept.id]);
        }
      }
    }

    console.log(`Departments seed complete. Added ${added} new departments.`);
  } catch (error) {
    console.error('Seed error:', error.message);
    process.exit(1);
  } finally {
    if (connection) await connection.end();
  }
}

seedDepartments();
