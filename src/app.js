import express from 'express';
import { notFound } from './shared/middleware/notFound.js';
import { errorHandler } from './shared/errors/errorHandler.js';

export const app = express();

app.use(express.json());

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.use(notFound);
app.use(errorHandler);