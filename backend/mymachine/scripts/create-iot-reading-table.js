/**
 * Creates just the IoTReadings table (and its indexes) without touching any
 * other table. Safe to run once on any environment after deploying the
 * IoT ingest feature. Run: node scripts/create-iot-reading-table.js
 */
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '..', '.env') });

import sequelize from '../src/config/database.js';
import { IoTReading } from '../src/models/index.js';

await sequelize.authenticate();
await IoTReading.sync(); // CREATE TABLE IF NOT EXISTS + its indexes
console.log('✅ IoTReadings table is ready.');
await sequelize.close();
