import { env } from './config/env.js';
import { connectDB, disconnectDB } from './config/db.js';
import { createApp } from './app.js';
import { seedIfEmpty } from './utils/seed.js';

async function bootstrap() {
  await connectDB();
  await seedIfEmpty();

  const app = createApp();
  const server = app.listen(env.port, () => {
    console.log(`[Finder API] Running on http://localhost:${env.port} (${env.nodeEnv})`);
  });

  const shutdown = async () => {
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

bootstrap().catch((err) => {
  console.error('[Finder API] Failed to start:', err);
  process.exit(1);
});
