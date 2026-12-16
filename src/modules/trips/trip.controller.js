import * as tripService from './trip.service.js';

export async function reserveCar(req, res) {
  const car = await tripService.reserveCar({
    carId: req.params.carId,
    driverId: req.body.driverId,
  });
  res.status(200).json(car);
}

export async function startTrip(req, res) {
  const car = await tripService.startTrip({
    carId: req.params.carId,
    driverId: req.body.driverId,
  });
  res.status(200).json(car);
}

export async function finishTrip(req, res) {
  const car = await tripService.finishTrip({
    carId: req.params.carId,
    driverId: req.body.driverId,
    endMileage: req.body.endMileage, 
    endFuelLevel: req.body.endFuelLevel, 
    location: req.body.location,
  });
  res.status(200).json(car);
}

export async function cancelReservation(req, res) {
  const car = await tripService.cancelReservation({
    carId: req.params.carId,
    driverId: req.body.driverId,
  });
  res.status(200).json(car);
}

export async function getTripsHistory(req, res) {
  const history = await tripService.getTripsHistory(req.params.carId);
  res.status(200).json(history);
}