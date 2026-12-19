import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import { createApp } from './app.js';

dotenv.config({ path: fileURLToPath(new URL('../../.env', import.meta.url)) });

const port = Number(process.env.PORT || 5000);
const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/taskpilot';

async function start() {
  await mongoose.connect(mongoUri);
  const app = createApp();
  app.listen(port, () => {
    console.log(`TaskPilot API listening on http://localhost:${port}`);
  });
}

start().catch((error) => {
  console.error('Unable to start server:', error.message);
  process.exit(1);
});
