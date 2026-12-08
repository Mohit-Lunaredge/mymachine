import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '..', '.env') });

import sequelize from '../src/config/database.js';

// Count indexes on Permissions before and after a plain sync()
async function countKeys() {
  const [rows] = await sequelize.query("SHOW INDEX FROM `Permissions`");
  const names = [...new Set(rows.map(r => r.Key_name))];
  return { total: names.length, names };
}

await sequelize.authenticate();
const before = await countKeys();
console.log('Permissions indexes BEFORE plain sync():', before.total);
console.log(before.names.join(', '));

// import models so associations are registered, then plain sync (as src/index.js does)
await import('../src/models/index.js');
await sequelize.sync();

const after = await countKeys();
console.log('\nPermissions indexes AFTER plain sync():', after.total);
console.log('Delta:', after.total - before.total);

await sequelize.close();
