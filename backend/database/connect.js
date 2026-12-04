import mongoose from 'mongoose';
import { ensureSeedData } from './seedRunner.js';

mongoose.set('strictQuery', true);

/**
 * Cached connection – required for serverless (Vercel) where the module may be reused
 * between invocations. Reuses the open connection or the in-flight connection promise.
 */
let cached = globalThis.__cvcraftMongo || { conn: null, promise: null };
globalThis.__cvcraftMongo = cached;

export const connectDB = async () => {
  if (cached.conn && mongoose.connection.readyState === 1) return cached.conn;
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is not defined. Copy .env.example to .env and set it.');
  if (!cached.promise) {
    cached.promise = mongoose
      .connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10000, maxPoolSize: 10 })
      .then(async (m) => {
        console.log(`✅ MongoDB connected: ${m.connection.host}`);
        await ensureSeedData();
        return m;
      })
      .catch((err) => {
        cached.promise = null;
        throw err;
      });
  }
  cached.conn = await cached.promise;
  return cached.conn;
};

export default connectDB;
