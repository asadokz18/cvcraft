import 'dotenv/config';
import mongoose from 'mongoose';
import { upsertSeedData } from './seedRunner.js';

const run = async () => {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI missing in .env');
  await mongoose.connect(process.env.MONGODB_URI);
  await upsertSeedData();
  await mongoose.disconnect();
  console.log('✅ Seeding complete');
};

run().catch((err) => {
  console.error('❌ Seeding failed:', err);
  process.exit(1);
});
