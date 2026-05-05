import 'dotenv/config';
import { createApp } from './app.js';
import { initDb } from './db/database.js';

const PORT = parseInt(process.env.PORT ?? '3000', 10);
// Optional: path to a built SPA directory (Vue dist/ or React out/)
const FRONTEND_DIR = process.env.FRONTEND_DIR;

async function main(): Promise<void> {
  // Initialise the database (creates tables on first run)
  await initDb();
  console.log('✔ Database initialised');

  const app = createApp(FRONTEND_DIR);

  app.listen(PORT, () => {
    console.log(`✔ Server listening on http://localhost:${PORT}`);
    console.log(`  API base: http://localhost:${PORT}/api/v1`);
    if (FRONTEND_DIR) {
      console.log(`  Frontend:  serving from ${FRONTEND_DIR}`);
    }
  });
}

main().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
