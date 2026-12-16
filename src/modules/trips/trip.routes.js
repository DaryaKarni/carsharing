import { Router } from "express";
import { cancelReservation, finishTrip, getTripsHistory, reserveCar, startTrip } from "./trip.controller.js";

export const tripRoutes = Router();

tripRoutes.post('/:carId/reserve', reserveCar);
tripRoutes.post('/:carId/start', startTrip);
tripRoutes.post('/:carId/finish', finishTrip);
tripRoutes.post('/:carId/cancel', cancelReservation);
tripRoutes.get('/:carId/history', getTripsHistory);
