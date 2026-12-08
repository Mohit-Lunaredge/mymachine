import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Try multiple possible .env locations
const envPaths = [
  path.join(__dirname, '..', '..', '.env'),
  path.join(process.cwd(), '.env'),
];

let envLoaded = false;
for (const envPath of envPaths) {
  if (fs.existsSync(envPath)) {
    dotenv.config({ path: envPath });
    console.log(`✅ Loaded .env from: ${envPath}`);
    envLoaded = true;
    break;
  }
}
if (!envLoaded) {
  console.log('⚠️ No .env file found! Using defaults.');
}

const ENV = (process.env.NODE_ENV || 'TEST').toUpperCase();

// ─── Hardcoded configs per environment ───
const configs = {
  PROD: {
    database: 'mekacom_mymachine',
    username: 'mekacom_mymachine',
    password: process.env.DB_PASS || '',
    host: 'localhost',
    port: 3306,
  },
  TEST: {
    database: process.env.DB_NAME || 'ship_pms',
    username: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || '',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '3306'),
  },
};

// Use PROD config if ENV=PROD, otherwise TEST
const dbConfig = configs[ENV] || configs.TEST;

// Debug log
console.log(`🌍 Environment: ${ENV}`);
console.log(`📦 DB Config: host=${dbConfig.host}, db=${dbConfig.database}, user=${dbConfig.username}, password=${dbConfig.password ? '***SET***' : '⚠️ EMPTY'}`);

const sequelize = new Sequelize(
  dbConfig.database,
  dbConfig.username,
  dbConfig.password,
  {
    host: dbConfig.host,
    port: dbConfig.port,
    dialect: 'mysql',
    logging: ENV === 'TEST' ? console.log : false,
    pool: {
      max: ENV === 'PROD' ? 20 : 10,
      min: 0,
      acquire: 30000,
      idle: 10000,
    },
    define: {
      timestamps: true,
      underscored: false,
      paranoid: false,
    },
  }
);

export default sequelize;
