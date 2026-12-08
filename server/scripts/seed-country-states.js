/**
 * Seed countries and their states/provinces/territories
 * Run: npm run db:seed:country-states (from project root) or from server folder
 * Uses countryStates data: India, US, Canada, Australia, UAE with full state lists
 */

import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { countryStates } from '../data/countryStates.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: join(__dirname, '..', '.env') });

const DB_NAME = process.env.DB_NAME || 'meka_asset_management';

const ISO_MAP = { IN: 'IND', US: 'USA', CA: 'CAN', AU: 'AUS', AE: 'ARE' };

async function seedCountryStates() {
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

    let countriesAdded = 0;
    let statesAdded = 0;

    for (const country of countryStates) {
      const { country_name, country_code, states } = country;
      const iso_code = ISO_MAP[country_code] || country_code;

      // Insert country if not exists
      const [existing] = await connection.query(
        'SELECT id FROM country WHERE code = ?', [country_code]
      );

      let countryId;
      if (existing.length > 0) {
        countryId = existing[0].id;
        console.log(`  Country ${country_name} (${country_code}) already exists`);
      } else {
        await connection.query(
          'INSERT INTO country (code, name, iso_code, status) VALUES (?, ?, ?, ?)',
          [country_code, country_name, iso_code, 'Active']
        );
        const [[row]] = await connection.query('SELECT LAST_INSERT_ID() as id');
        countryId = row.id;
        countriesAdded++;
        console.log(`  Added country: ${country_name} (${country_code})`);
      }

      // Insert states for this country
      for (const state of states) {
        const [stateExists] = await connection.query(
          'SELECT id FROM state WHERE country_id = ? AND code = ?',
          [countryId, state.code]
        );

        if (stateExists.length === 0) {
          await connection.query(
            'INSERT INTO state (code, name, country_id, status) VALUES (?, ?, ?, ?)',
            [state.code, state.name, countryId, 'Active']
          );
          statesAdded++;
        }
      }
    }

    connection.end();
    console.log('\nCountry-States seed complete!');
    console.log(`  Countries added: ${countriesAdded}`);
    console.log(`  States added: ${statesAdded}`);
    console.log(`  Total countries in data: ${countryStates.length}`);
  } catch (error) {
    console.error('Error seeding country-states:', error.message);
    if (error.code === 'ECONNREFUSED') {
      console.error('\nMake sure MySQL is running. Check .env for DB_HOST, DB_USER, DB_PASSWORD.');
    }
    if (connection) connection.end();
    process.exit(1);
  }
}

seedCountryStates();
