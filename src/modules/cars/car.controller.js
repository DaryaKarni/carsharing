import * as carService from './car.service.js';

export async function getCars(req, res) {
  const result = await carService.getAllCars(req.query);
  res.status(200).json(result);
}

export async function getCar(req, res) {
  const car = await carService.getCarById(req.params.id);
  res.status(200).json(car);
}

export async function createCar(req, res) {
  const car = await carService.createCar(req.body);
  res.status(201).json(car);
}

export async function updateCar(req, res) {
  const car = await carService.updateCar(req.params.id, req.body);
  res.status(200).json(car);
}

export async function deleteCar(req, res) {
  await carService.deleteCar(req.params.id);
  res.sendStatus(204);
}