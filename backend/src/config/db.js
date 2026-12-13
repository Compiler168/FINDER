import mongoose from 'mongoose';
import { env } from './env.js';

let memoryServer = null;
let connectPromise = null;

function serializeValue(val) {
  if (val instanceof mongoose.Types.ObjectId) {
    return val.toString();
  }
  if (Array.isArray(val)) {
    return val.map(serializeValue);
  }
  return val;
}

/**
 * Normalizes Mongoose JSON serialization: exposes string `id`, removes `_id` / `__v`,
 * and ensures nested ObjectId references serialize cleanly as strings.
 */
export function applyStandardJsonTransform(schema, hiddenFields = []) {
  schema.set('toJSON', {
    virtuals: true,
    versionKey: false,
    transform: (_doc, ret) => {
      if (ret._id) {
        ret.id = ret._id.toString();
        delete ret._id;
      }
      for (const field of hiddenFields) {
        delete ret[field];
      }
      for (const [key, val] of Object.entries(ret)) {
        if (val instanceof mongoose.Types.ObjectId || Array.isArray(val)) {
          ret[key] = serializeValue(val);
        }
      }
      return ret;
    },
  });
}

export async function connectDB(uriOverride) {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }
  if (connectPromise) {
    return connectPromise;
  }

  connectPromise = (async () => {
    let uri = uriOverride || env.mongodbUri;

    if (!uriOverride && env.useInMemoryDb) {
      const { MongoMemoryServer } = await import('mongodb-memory-server');
      memoryServer = await MongoMemoryServer.create();
      uri = memoryServer.getUri();
    }

    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000,
    });

    return mongoose.connection;
  })().catch((err) => {
    connectPromise = null;
    throw err;
  });

  return connectPromise;
}

export async function disconnectDB() {
  connectPromise = null;
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
