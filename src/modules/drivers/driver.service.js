import mongoose from "mongoose";
import { createAppError } from "../../shared/errors/appError.js";
import { Driver } from "./driver.model.js";

const ALLOWED_FIELDS = [
  'licenseNumber', 
  'firstName', 
  'lastName', 
  'phone', 
  'email'
];

function assertValidId(id) {
  if(!mongoose.isValidObjectId(id)){
    throw createAppError('Invalid driver ID format', 400);
  }
}

export async function getAllDrivers({ page = 1, limit = 20 } = {}) {
  const pageNumber = Math.max(1, Number(page) || 1);
  const limitNumber = Math.min(100, Math.max(1, Number(limit) || 20));
  const skip = (pageNumber - 1) * limitNumber;

  const [items, total] = await Promise.all([
    Driver.find()
      .populate('activeCar', 'vin registrationNumber status')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNumber),
    Driver.countDocuments(),
  ]);

  return {
    items,
    pagination: {
      total,
      page: pageNumber,
      limit: limitNumber,
      pages: Math.ceil(total / limitNumber),
    },
  };
}

export async function getDriverById(id) {
  assertValidId(id);

  const driver = await Driver.findById(id).populate(
    'activeCar',
    'vin registrationNumber status location'
  );

  if (!driver) {
    throw createAppError('Driver not found', 404);
  }

  return driver;
}

export async function createDriver(payload = {}) {
  const { licenseNumber, firstName, lastName, phone, email } = payload;

  return Driver.create({
    licenseNumber,
    firstName,
    lastName,
    phone,
    email,
  });
}

export async function updateDriver(id, payload = {}) {
  assertValidId(id); 

  const updateData = {};
  for (const field of ALLOWED_FIELDS) {
    if(payload[field] !== undefined) {
      updateData[field] = payload[field];
    }
  }

  const driver = await Driver.findByIdAndUpdate(id, updateData, {
    new: true,
    runValidators: true,
  });

  if (!driver) {
    throw createAppError('Driver not found', 404);
  }

  return driver;
}

export async function deleteDriver(id) {
  assertValidId(id);

  const driver = await Driver.findById(id);

  if(!driver) {
    throw createAppError('Driver not found', 404);
  }

  if (driver.activeCar) {
    throw createAppError('Cannot delete driver with an active reservation or trip', 409);
  }

  await Driver.deleteOne({_id: id});
}