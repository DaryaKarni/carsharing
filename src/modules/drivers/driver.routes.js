import { Router } from "express";
import { createDriver, deleteDriver, getDriver, getDrivers, updateDriver } from "./driver.controller.js";

export const driverRoutes = Router();

driverRoutes.get('/', getDrivers);
driverRoutes.get('/:id', getDriver);
driverRoutes.post('/', createDriver);
driverRoutes.patch('/:id', updateDriver);
driverRoutes.delete('/:id', deleteDriver);
