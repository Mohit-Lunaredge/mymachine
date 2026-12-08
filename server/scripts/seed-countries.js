/**
 * Seed all countries into the database
 * Run: npm run db:seed:countries (from project root) or npm run db:seed:countries (from server folder)
 * Uses INSERT IGNORE to skip countries that already exist (by code)
 */

import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { countries } from '../data/countries.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: join(__dirname, '..', '.env') });

const DB_NAME = process.env.DB_NAME || 'meka_asset_management';

async function seedCountries() {
  let connection;

  try {
    console.log('Connecting to MySQL...');
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '3306', 10),
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
    });

    await connection.query(`USE \`${DB_NAME}\``);

    let added = 0;
    let skipped = 0;

    for (const [code, name, iso_code] of countries) {
      try {
        const [result] = await connection.query(
          'INSERT IGNORE INTO country (code, name, iso_code, status) VALUES (?, ?, ?, ?)',
          [code, name, iso_code, 'Active']
        );
        if (result.affectedRows > 0) {
          added++;
        } else {
          skipped++;
        }
      } catch (err) {
        console.warn(`  Skip ${code} (${name}): ${err.message}`);
        skipped++;
      }
    }

    connection.end();
    console.log(`\nCountries seed complete!`);
    console.log(`  Added: ${added}`);
    console.log(`  Skipped (already exist): ${skipped}`);
    console.log(`  Total in list: ${countries.length}`);
  } catch (error) {
    console.error('Error seeding countries:', error.message);
    if (error.code === 'ECONNREFUSED') {
      console.error('\nMake sure MySQL is running. Check .env for DB_HOST, DB_USER, DB_PASSWORD.');
    }
    if (connection) connection.end();
    process.exit(1);
  }
}

seedCountries();
