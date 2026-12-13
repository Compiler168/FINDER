import { connectDB, disconnectDB } from '../config/db.js';
import { seedIfEmpty } from './seed.js';

async function main() {
  await connectDB();
  const res = await seedIfEmpty();
  console.log(res.seeded ? '[Seed] Initial MongoDB records inserted.' : '[Seed] Database already populated.');
  await disconnectDB();
}

main().catch((err) => {
  console.error('[Seed] Error:', err);
  process.exit(1);
});
