import 'dotenv/config';
import { createLocalApp } from './app.js';

const PORT = Number(process.env.PORT || 3001);
const DB_PATH = process.env.LOCAL_DB_PATH || './local-db/dev.sqlite';

const { app } = createLocalApp({ dbPath: DB_PATH, seed: true });

app.listen(PORT, '127.0.0.1', () => {
  console.log(`TahfidzRU local API server running at http://127.0.0.1:${PORT} (DB: ${DB_PATH})`);
});
