import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

// Connection for running queries (after database exists)
export async function getConnection() {
  return mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '3306', 10),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'meka_asset_management',
  });
}

// Connection without database (for initial setup)
export async function getConnectionWithoutDb() {
  return mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '3306', 10),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
  });
}
