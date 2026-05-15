//start the server

import 'dotenv/config';
import app from './app.js';
import { initializeDatabase } from './db/database.js';

initializeDatabase();

const PORT = process.env.PORT || 3000;
app.listen(PORT, (error?: Error) => {
  if (error) throw error;
  console.log(`Server running on http://localhost:${PORT}`);
});
