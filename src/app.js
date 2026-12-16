import express from 'express';
import { notFound } from './shared/middleware/notFound.js';
import { errorHandler } from './shared/errors/errorHandler.js';
import { driverRoutes } from './modules/drivers/index.js';
import { carRoutes } from './modules/cars/car.routes.js';
import { tripRoutes } from './modules/trips/trip.routes.js';

export const app = express();

app.use(express.json());

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.use('/api/cars', carRoutes);
app.use('/api/drivers', driverRoutes);
app.use('/api/trips', tripRoutes);

app.use(notFound);
app.use(errorHandler);