import { connectDB } from '../backend/src/config/db.js';
import { createApp } from '../backend/src/app.js';
import { seedIfEmpty } from '../backend/src/utils/seed.js';

let initPromise = null;
const app = createApp();

async function ensureInitialized() {
  if (!initPromise) {
    initPromise = (async () => {
      await connectDB();
      await seedIfEmpty();
    })().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  return initPromise;
}

export default async function handler(req, res) {
  await ensureInitialized();
  return app(req, res);
}
