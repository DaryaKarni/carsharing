import mongoose from "mongoose";
import { createAppError } from "../../shared/errors/appError.js";
import { Driver } from "../drivers/driver.model.js";
import { CAR_STATUS } from "../cars/car.status.js";
import { Car } from "../cars/car.model.js";

function assertValidId(id, entityName) {
  if (!mongoose.isValidObjectId(id)) {
    throw createAppError(`Invalid ${entityName} ID format`, 400);
  }
}

export async function reserveCar({ carId, driverId }) {
  assertValidId(carId, 'car');
  assertValidId(driverId, 'driver');

  const driver = await Driver.findOneAndUpdate(
    { _id: driverId, activeCar: null },
    { $set: { activeCar: carId} },
    { new: true }
  );

  if(!driver) {
    const driverExists = await Driver.exists({ _id: driverId });
    if (!driverExists) {
      throw createAppError('Driver not found', 404);
    }
    throw createAppError('Driver already has an active reservation or trip', 409);
  }

  try {
    const car = await Car.findOneAndUpdate(
      { _id: carId, status: CAR_STATUS.FREE },
      { $set : { 
          status: CAR_STATUS.RESERVED,
          currentRun: {
            driver: driverId,
            reservedAt: new Date(),
            startedAt: null,
            startMileage: null,
            startFuelLevel: null,
          }
        }
      },
      { new: true, 
        runValidators: true
      }
    ).populate('currentRun.driver', 'firstName lastName licenseNumber phone');

    if (!car) {
      await Driver.updateOne(
        { _id: driverId, activeCar: carId },
        { $set: { activeCar: null } }
      );
      const existingCar = await Car.findById(carId).select('status');
      if(!existingCar) {
        throw createAppError('Car not found', 404);
      }
      throw createAppError(`Cannot reserve car with status "${existingCar.status}"`, 409);
    }

    return car;
  } catch(err) {
    if(!err.isOperational) {
      await Driver.updateOne(
        { _id: driverId, activeCar: carId },
        { $set: { activeCar: null } }
      );
    }
    throw err;
  }
}

export async function startTrip({ carId, driverId }) {
  assertValidId(carId, 'car');
  assertValidId(driverId, 'driver');

  const car = await Car.findById(carId);

  if(!car) {
    throw createAppError('Car not found', 404);
  }

  if(car.status !== CAR_STATUS.RESERVED) {
    throw createAppError(`Cannot start trip for car with status "${car.status}"`, 409);
  }

  if(!car.currentRun?.driver || String(car.currentRun.driver) !== String(driverId)) {
    throw createAppError('Only the driver who reserved this car can start the trip', 403);
  }

  const startedCar = await Car.findOneAndUpdate(
    { _id: carId,
      status: CAR_STATUS.RESERVED,
      'currentRun.driver': driverId,
    },
    {
      $set: {
        status: CAR_STATUS.IN_USE,
        'currentRun.startedAt': new Date(),
        'currentRun.startMileage': car.mileage,
        'currentRun.startFuelLevel': car.fuelLevel,
      }
    },
    { new: true, runValidators: true }
  ).populate('currentRun.driver', 'firstName lastName licenseNumber phone');

  if (!startedCar) {
    throw createAppError('Car reservation state changed concurrently', 409);
  }

  return startedCar;
}

export async function finishTrip({ carId, driverId, endMileage, endFuelLevel, location }) {
  assertValidId(carId, 'car');
  assertValidId(driverId, 'driver');
  
  if (typeof endMileage !== 'number' || !Number.isFinite(endMileage) || endMileage < 0) {
    throw createAppError('endMileage must be a non-negative number', 400);
  }

  if (
    typeof endFuelLevel !== 'number' ||
    !Number.isFinite(endFuelLevel) ||
    endFuelLevel < 0 ||
    endFuelLevel > 100
  ) {
    throw createAppError('endFuelLevel must be a number between 0 and 100', 400);
  }

  const car = await Car.findById(carId);

  if(!car) {
    throw createAppError('Car not found', 404);
  }

  if(car.status !== CAR_STATUS.IN_USE) {
    throw createAppError(`Cannot finish trip for car with status "${car.status}"`, 409);
  }

  if(!car.currentRun?.driver || String(car.currentRun.driver) !== String(driverId)) {
    throw createAppError('Only the active driver can finish this trip', 403);
  }

  if (endMileage < car.currentRun.startMileage) {
    throw createAppError(
      `endMileage (${endMileage}) cannot be less than startMileage (${car.currentRun.startMileage})`,
      400
    );
  }

  const tripRecord = {
    driver: car.currentRun.driver,
    reservedAt: car.currentRun.reservedAt,
    startedAt: car.currentRun.startedAt,
    endedAt: new Date(),
    startMileage: car.currentRun.startMileage,
    endMileage,
    startFuelLevel: car.currentRun.startFuelLevel,
    endFuelLevel,
  };

  const setUpdate = {
    status: CAR_STATUS.FREE,
    mileage: endMileage,
    fuelLevel: endFuelLevel,
    currentRun: null,
  };

  if(location !== undefined) {
    setUpdate.location = location;
  }

  const finishedCar = await Car.findOneAndUpdate(
    { _id: carId,
      status: CAR_STATUS.IN_USE,
      'currentRun.driver': driverId,
    },
    {
      $set: setUpdate,
      $push: { tripsHistory: tripRecord }
    },
    { new: true, runValidators: true }
  ).populate('tripsHistory.driver', 'firstName lastName licenseNumber');

  if (!finishedCar) {
    throw createAppError('Trip state changed concurrently', 409);
  }

  await Driver.updateOne(
    { _id: driverId, activeCar: carId },
    { $set: { activeCar: null } }
  );

  return finishedCar;
}

export async function cancelReservation({ carId, driverId }) {
  assertValidId(carId, 'car');
  assertValidId(driverId, 'driver');

  const car = await Car.findById(carId);
  if (!car) {
    throw createAppError('Car not found', 404);
  }

  if (car.status !== CAR_STATUS.RESERVED) {
    throw createAppError(`Cannot cancel reservation for car with status "${car.status}"`, 409);
  }

  if (!car.currentRun?.driver || String(car.currentRun.driver) !== String(driverId)) {
    throw createAppError('Only the driver who reserved this car can cancel the reservation', 403);
  }

  const updatedCar = await Car.findOneAndUpdate(
    {
      _id: carId,
      status: CAR_STATUS.RESERVED,
      'currentRun.driver': driverId,
    },
    {
      $set: {
        status: CAR_STATUS.FREE,
        currentRun: null,
      },
    },
    { new: true }
  );

  if (!updatedCar) {
    throw createAppError('Car reservation state changed concurrently', 409);
  }

  await Driver.updateOne(
    { _id: driverId, activeCar: carId },
    { $set: { activeCar: null } }
  );

  return updatedCar;
}

export async function getTripsHistory(carId) {
  assertValidId(carId, 'car');

  const car = await Car.findById(carId)
    .select('vin registrationNumber tripsHistory')
    .populate('tripsHistory.driver', 'firstName lastName licenseNumber');

  if(!car) {
    throw createAppError('Car not found', 404);
  }

  return car.tripsHistory;
}