/**
 * Seed additional cities - adds real Indian city data
 * Run: npm run db:seed
 */

import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: join(__dirname, '..', '.env') });

const DB_NAME = process.env.DB_NAME || 'meka_asset_management';

// Real Indian cities - major cities by population
const CITIES = [
  ['Mumbai', 'Maharashtra'],
  ['Delhi', 'Delhi'],
  ['Bangalore', 'Karnataka'],
  ['Hyderabad', 'Telangana'],
  ['Ahmedabad', 'Gujarat'],
  ['Chennai', 'Tamil Nadu'],
  ['Kolkata', 'West Bengal'],
  ['Pune', 'Maharashtra'],
  ['Surat', 'Gujarat'],
  ['Jaipur', 'Rajasthan'],
  ['Lucknow', 'Uttar Pradesh'],
  ['Kanpur', 'Uttar Pradesh'],
  ['Nagpur', 'Maharashtra'],
  ['Indore', 'Madhya Pradesh'],
  ['Thane', 'Maharashtra'],
  ['Bhopal', 'Madhya Pradesh'],
  ['Visakhapatnam', 'Andhra Pradesh'],
  ['Vadodara', 'Gujarat'],
  ['Firozabad', 'Uttar Pradesh'],
  ['Ludhiana', 'Punjab'],
  ['Rajkot', 'Gujarat'],
  ['Agra', 'Uttar Pradesh'],
  ['Siliguri', 'West Bengal'],
  ['Nashik', 'Maharashtra'],
  ['Faridabad', 'Haryana'],
  ['Patna', 'Bihar'],
  ['Meerut', 'Uttar Pradesh'],
  ['Kalyan', 'Maharashtra'],
  ['Vasai-Virar', 'Maharashtra'],
  ['Varanasi', 'Uttar Pradesh'],
  ['Srinagar', 'Jammu and Kashmir'],
  ['Aurangabad', 'Maharashtra'],
  ['Dhanbad', 'Jharkhand'],
  ['Amritsar', 'Punjab'],
  ['Allahabad', 'Uttar Pradesh'],
  ['Ranchi', 'Jharkhand'],
  ['Howrah', 'West Bengal'],
  ['Coimbatore', 'Tamil Nadu'],
  ['Jabalpur', 'Madhya Pradesh'],
  ['Gwalior', 'Madhya Pradesh'],
];

async function seedCities() {
  let connection;
  try {
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '3306', 10),
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: DB_NAME,
    });

    const [states] = await connection.query('SELECT id, name FROM state');
    const stateMap = Object.fromEntries(states.map((s) => [s.name, s.id]));

    // Ensure we have required states
    const neededStates = [...new Set(CITIES.map(([, s]) => s))];
    const [[india]] = await connection.query('SELECT id FROM country WHERE code = ?', ['IN']);
    const indiaId = india?.id || 1;
    const stateCodes = { 'Madhya Pradesh': 'MP', 'Andhra Pradesh': 'AP', 'Jammu and Kashmir': 'JK', 'Tamil Nadu': 'TN', 'Uttar Pradesh': 'UP', 'West Bengal': 'WB', 'Maharashtra': 'MH', 'Gujarat': 'GJ', 'Rajasthan': 'RJ', 'Karnataka': 'KA', 'Telangana': 'TS', 'Delhi': 'DL', 'Punjab': 'PB', 'Haryana': 'HR', 'Bihar': 'BR', 'Jharkhand': 'JH' };
    for (const stateName of neededStates) {
      if (!stateMap[stateName]) {
        const code = stateCodes[stateName] || stateName.slice(0, 2).toUpperCase();
        await connection.query(
          'INSERT INTO state (code, name, country_id, status) VALUES (?, ?, ?, ?)',
          [code, stateName, indiaId, 'Active']
        );
        const [[newState]] = await connection.query('SELECT id FROM state WHERE name = ?', [stateName]);
        stateMap[stateName] = newState?.id;
      }
    }

    let added = 0;
    for (const [cityName, stateName] of CITIES) {
      const stateId = stateMap[stateName] || null;
      const [existing] = await connection.query('SELECT id FROM city WHERE name = ? AND state_id = ?', [cityName, stateId]);
      if (existing.length === 0) {
        await connection.query('INSERT INTO city (name, state_id, status) VALUES (?, ?, ?)', [cityName, stateId, 'Active']);
        added++;
      }
    }

    console.log(`Cities seed complete. Added ${added} new cities. Total cities in DB: ${CITIES.length} entries processed.`);
  } catch (error) {
    console.error('Seed error:', error.message);
    process.exit(1);
  } finally {
    if (connection) await connection.end();
  }
}

seedCities();
