import dotenv from 'dotenv';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const nodeEnv = process.env.NODE_ENV || 'development';
const isProd = nodeEnv === 'production';

// Ephemeral fallback ONLY for non-production local/test runs if JWT_SECRET is omitted.
const devFallbackSecret = crypto.randomBytes(48).toString('hex');

if (isProd && !process.env.JWT_SECRET) {
  throw new Error('FATAL: JWT_SECRET environment variable must be defined in production.');
}

if (isProd && !process.env.MONGODB_URI) {
  throw new Error('FATAL: MONGODB_URI environment variable must be defined in production.');
}

export const env = {
  nodeEnv,
  isProd,
  port: Number(process.env.PORT || 5000),
  mongodbUri: process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/finder_portal',
  jwtSecret: process.env.JWT_SECRET || devFallbackSecret,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  corsOrigins: (process.env.CORS_ORIGIN || 'http://localhost:5173,https://finder-lyart-sigma.vercel.app')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean),
  allowDemoLogin: process.env.ALLOW_DEMO_LOGIN !== 'false',
  useInMemoryDb: process.env.USE_IN_MEMORY_DB === 'true',
  seedDefaultPassword: process.env.SEED_DEFAULT_PASSWORD || 'FinderDemo@2026',
};
