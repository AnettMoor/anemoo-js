import 'dotenv/config';
import { createApp } from './app.js';
import { initDb } from './db/database.js';

const PORT = parseInt(process.env.PORT ?? '3000', 10);

async function main(): Promise<void> {
  // Initialise the database (creates tables on first run)
  await initDb();
  console.log('✔ Database initialised');

  const app = createApp();

  app.listen(PORT, () => {
    console.log(`✔ Server listening on http://localhost:${PORT}`);
    console.log(`  API base: http://localhost:${PORT}/api/v1`);
  });
}

main().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
