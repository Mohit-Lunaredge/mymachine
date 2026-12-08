/**
 * One-time script to fix duplicate indexes on the live database.
 * Run on the live server: node scripts/fix-indexes.js
 *
 * This does NOT import models (avoids triggering sync).
 * Uses raw MySQL connection directly.
 */

import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import mysql from 'mysql2/promise';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Load .env
const envPaths = [
  path.join(__dirname, '..', '.env'),
  path.join(__dirname, '..', '..', '.env'),
  path.join(process.cwd(), '.env'),
];
for (const envPath of envPaths) {
  if (fs.existsSync(envPath)) {
    dotenv.config({ path: envPath });
    console.log(`Loaded .env from: ${envPath}`);
    break;
  }
}

const ENV = (process.env.NODE_ENV || 'TEST').toUpperCase();
const configs = {
  PROD: {
    database: 'mekacom_mymachine',
    user: 'mekacom_mymachine',
    password: process.env.DB_PASS || 'cHDUddN9g*%)l_0V',
    host: 'localhost',
    port: 3306,
  },
  TEST: {
    database: process.env.DB_NAME || 'ship_pms',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || '',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '3306'),
  },
};

const dbConfig = configs[ENV] || configs.TEST;
console.log(`Environment: ${ENV}`);
console.log(`DB: ${dbConfig.database}@${dbConfig.host}\n`);

async function fix() {
  const db = await mysql.createConnection(dbConfig);
  console.log('Connected!\n');

  // ========== STEP 1: Remove duplicate indexes ==========
  console.log('=== STEP 1: Removing duplicate indexes ===\n');

  const [tables] = await db.query(
    `SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA = ? AND TABLE_TYPE = 'BASE TABLE'`,
    [dbConfig.database]
  );

  let totalDropped = 0;
  for (const { TABLE_NAME } of tables) {
    const [indexes] = await db.query(`SHOW INDEX FROM \`${TABLE_NAME}\``);

    // Group indexes by column signature
    const seen = {};
    const toDrop = [];

    for (const idx of indexes) {
      if (idx.Key_name === 'PRIMARY') continue;
      const sig = `${idx.Column_name}:${idx.Non_unique}`;

      if (seen[sig]) {
        toDrop.push(idx.Key_name);
      } else {
        seen[sig] = idx.Key_name;
      }
    }

    for (const keyName of toDrop) {
      try {
        await db.query(`ALTER TABLE \`${TABLE_NAME}\` DROP INDEX \`${keyName}\``);
        console.log(`  Dropped: ${TABLE_NAME}.${keyName}`);
        totalDropped++;
      } catch (e) {
        // Already dropped or doesn't exist
      }
    }
  }

  console.log(`\nDropped ${totalDropped} duplicate indexes.\n`);

  // ========== STEP 2: Add missing columns ==========
  console.log('=== STEP 2: Adding missing columns ===\n');

  const columnsToAdd = [
    ['Users', 'companyId', 'INTEGER NULL'],
    ['Suppliers', 'companyId', 'INTEGER NULL'],
    ['Assets', 'image', 'VARCHAR(255) NULL'],
    ['Assets', 'responsiblePersonId', 'INTEGER NULL'],
    ['Vessels', 'image', 'VARCHAR(255) NULL'],
    ['Vessels', 'responsiblePersonId', 'INTEGER NULL'],
    ['Components', 'image', 'VARCHAR(255) NULL'],
    ['Components', 'responsiblePersonId', 'INTEGER NULL'],
    ['Departments', 'companyId', 'INTEGER NULL'],
    ['Departments', 'assetId', 'INTEGER NULL'],
    ['OperatorAssignments', 'shiftType', "VARCHAR(255) DEFAULT 'day'"],
    ['OperatorAssignments', 'status', "VARCHAR(255) DEFAULT 'active'"],
  ];

  for (const [table, column, type] of columnsToAdd) {
    try {
      const [cols] = await db.query(`SHOW COLUMNS FROM \`${table}\` LIKE ?`, [column]);
      if (cols.length === 0) {
        await db.query(`ALTER TABLE \`${table}\` ADD COLUMN \`${column}\` ${type}`);
        console.log(`  Added: ${table}.${column}`);
      } else {
        console.log(`  Exists: ${table}.${column}`);
      }
    } catch (e) {
      console.log(`  Skip: ${table}.${column} - ${e.message.slice(0, 60)}`);
    }
  }

  console.log('\n=== ALL DONE ===');
  console.log('Now run: node src/index.js');

  await db.end();
  process.exit(0);
}

fix().catch(e => { console.error('Error:', e.message); process.exit(1); });
