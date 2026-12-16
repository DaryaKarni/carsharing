import mongoose from 'mongoose';
import { env } from './config/env.js';
import { connectDatabase } from './infrastructure/database/connect.js';
import { app } from './app.js';

let server;

async function start() {
  try {
    await connectDatabase(env.mongoUri);

    server = app.listen(env.port, () => {
      console.log(`Server is running on port ${env.port} (${env.nodeEnv})`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

async function shutdown(signal) {
  console.log(`Received ${signal}. Starting graceful shutdown...`);

  try {
    if (server) {
      await new Promise((resolve, reject) => {
        server.close((err) => (err ? reject(err) : resolve()));
      });
    }

    await mongoose.connection.close();
    console.log('MongoDB connection closed. Exiting.');
    process.exit(0);
  } catch (err) {
    console.error('Error during shutdown:', err);
    process.exit(1);  
  }
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

start();