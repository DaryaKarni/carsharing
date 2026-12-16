import mongoose from "mongoose"
import { createAppError } from "../../shared/errors/appError.js"
import { CAR_STATUS, CAR_STATUSES } from "./car.status.js";
import { Car } from "./car.model.js";

const ACTIVE_TRIP_STATUSES = [CAR_STATUS.RESERVED, CAR_STATUS.IN_USE];  
const ALLOWED_FIELDS = [
  'vin',
  'registrationNumber',
  'productionInfo',
  'status',
  'fuelLevel',
  'mileage',
  'location',
];

function assertValidId(id) {
  if(!mongoose.isValidObjectId(id)){
    throw createAppError('Invalid car ID format', 400);
  }
}

export async function getAllCars({status, page = 1, limit = 20} = {}){
  const filter = {};

  if(status){
    if(!CAR_STATUSES.includes(status)){
      throw createAppError(`Invalid status filter: ${status}`, 400);
    }
    filter.status = status;
  }

  const pageNumber = Math.max(1, Number(page) || 1);
  const limitNumber = Math.min(100, Math.max(1, Number(limit) || 20));
  const skip = (pageNumber - 1) * limitNumber;

  const [items, total] = await Promise.all([
    Car.find(filter)
      .populate('currentRun.driver', 'firstName lastName licenseNumber')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNumber),
    Car.countDocuments(filter),
  ]);

  return {
    items,
    pagination: {
      total,
      page: pageNumber,
      limit: limitNumber,
      pages: Math.ceil(total / limitNumber),
    }
  };
}

export async function getCarById(id) {
  assertValidId(id);

  const car = await Car.findById(id)
    .populate('currentRun.driver', 'firstName lastName licenseNumber phone')
    .populate('tripsHistory.driver', 'firstName lastName licenseNumber')
  
  if(!car){
    throw createAppError('Car not found', 404);
  }

  return car;
}

export async function createCar(payload = {}){
  const {vin, registrationNumber, productionInfo, fuelLevel, mileage, location, status} = payload;

  if (status && ACTIVE_TRIP_STATUSES.includes(status)) {
    throw createAppError(`Cannot create a car directly in "${status}" status`, 400);
  }

  return Car.create({
    vin,
    registrationNumber,
    productionInfo,
    fuelLevel,
    mileage,
    location,
    status: status || CAR_STATUS.FREE,
  });
}

export async function updateCar(id, payload = {}) {
  assertValidId(id);

  const car = await Car.findById(id)
  if(!car){
    throw createAppError('Car not found', 404);
  }

  if (payload.status !== undefined) {
    if (ACTIVE_TRIP_STATUSES.includes(payload.status)) {
      throw createAppError(
        `Status "${payload.status}" can only be set via trip endpoints`,
        409
      );
    }
    if (ACTIVE_TRIP_STATUSES.includes(car.status)) {
      throw createAppError(`Cannot change status while car is "${car.status}"`, 409);
    }
  }

  const updateData = {};
  for (const field of ALLOWED_FIELDS) {
    if (payload[field] !== undefined) {
      updateData[field] = payload[field];
    }
  }

  return Car.findByIdAndUpdate(id, updateData, {
    new: true,
    runValidators: true,
  });
}

export async function deleteCar(id) {
  assertValidId(id);

  const car = await Car.findById(id);
  if(!car){
    throw createAppError('Car not found', 404);
  }

  if (ACTIVE_TRIP_STATUSES.includes(car.status)) {
    throw createAppError(`Cannot delete car while it is "${car.status}"`, 409);
  }

  await Car.deleteOne({_id: id});
}

