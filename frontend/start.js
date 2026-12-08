import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
process.chdir(__dirname);

const { createServer } = await import('vite');
const server = await createServer({
  configFile: path.join(__dirname, 'vite.config.js'),
  root: __dirname,
});
await server.listen();
server.printUrls();
