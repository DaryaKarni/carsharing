import * as driverService from './driver.service.js';

export async function getDrivers(req, res) {
  const drivers = await driverService.getAllDrivers(req.query);
  res.status(200).json(drivers);
}

export async function getDriver(req, res) {
  const driver = await driverService.getDriverById(req.params.id);
  res.status(200).json(driver);
}

export async function createDriver(req, res) {
  const driver = await driverService.createDriver(req.body);
  res.status(201).json(driver);
}

export async function updateDriver(req, res) {
  const driver = await driverService.updateDriver(req.params.id, req.body);
  res.status(200).json(driver);
}

export async function deleteDriver(req, res) {
  await driverService.deleteDriver(req.params.id);
  res.sendStatus(204);
}