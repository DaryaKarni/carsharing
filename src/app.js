import express from 'express';
import swaggerUi from 'swagger-ui-express';
import { swaggerDocument } from './docs/swagger.js';
import { carRoutes } from './modules/cars/index.js';
import { driverRoutes } from './modules/drivers/index.js';
import { tripRoutes } from './modules/trips/index.js';
import { notFound } from './shared/middleware/notFound.js';
import { errorHandler } from './shared/errors/errorHandler.js';

export const app = express();

app.use(express.json());

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

app.use('/api/cars', carRoutes);
app.use('/api/drivers', driverRoutes);
app.use('/api/trips', tripRoutes);

app.use(notFound);
app.use(errorHandler);