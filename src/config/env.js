import dotenv from 'dotenv';

dotenv.config();

const requiredVars = ['MONGO_URI'];

for (const varName of requiredVars) {
  if (!process.env[varName]) {
    throw new Error(`Missing required environment variable: ${varName}`);
  }
}

const port = Number(process.env.PORT) || 3000;

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port,
  mongoUri: process.env.MONGO_URI,
};