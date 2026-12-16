import { Router } from 'express';
import { getCars, getCar, createCar, updateCar, deleteCar } from './car.controller.js';

export const carRoutes = Router();

carRoutes.get('/', getCars);
carRoutes.get('/:id', getCar);
carRoutes.post('/', createCar);
carRoutes.patch('/:id', updateCar);
carRoutes.delete('/:id', deleteCar);