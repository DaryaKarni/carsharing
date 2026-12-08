import mongoose from 'mongoose';

let isListenersAttached = false;

export async function connectDatabase(mongoUri) {
  if (!isListenersAttached) {
    mongoose.connection.on('connected', () => {
      console.log('MongoDB connected');
    });

    mongoose.connection.on('error', (err) => {
      console.error('MongoDB connection error:', err);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('MongoDB disconnected');
    });

    isListenersAttached = true;
  }

  await mongoose.connect(mongoUri);
}