import { Schema, model } from "mongoose";
import { CAR_STATUS, CAR_STATUSES} from './car.status.js';

const productionInfoSchema = new Schema(
  {
    brand: {
      type: String,
      required: [true, 'Brand is required'],
      trim: true,
      minlength: [1, 'Brand cannot be empty'],
      maxlength: [60, 'Brand is too long'],
    },
    model: {
      type: String,
      required: [true, 'Model is required'],
      trim: true,
      minlength: [1, 'Model cannot be empty'],
      maxlength: [60, 'Model is too long'],
    },
    year: {
      type: Number,
      required: [true, 'Production year is required'],
      min: [1980, 'Production year must be >= 1980'],
      max: [new Date().getFullYear() + 1, 'Production year is invalid'],
      validate: {
        validator: Number.isInteger,
        message: 'Production year must be an integer',
      },
    },
  },
  { _id: false }
);

const geoPointSchema = new Schema(
  {
    type: {
      type: String,
      enum: {
        values: ['Point'],
        message: 'GeoJSON location type must be "Point"',
      },
      default: 'Point',
    },
    coordinates: {
      type: [Number],
      required: [true, 'Coordinates are required'],
      validate: {
        validator(coords) {
          if (!Array.isArray(coords) || coords.length !== 2) {
            return false;
          }
          const [lng, lat] = coords;
          return (
            typeof lng === 'number' &&
            typeof lat === 'number' &&
            Number.isFinite(lng) &&
            Number.isFinite(lat) &&
            lng >= -180 &&
            lng <= 180 &&
            lat >= -90 &&
            lat <= 90
          );
        },
        message: 'Coordinates must be [longitude, latitude] within valid ranges',
      },
    },
  },
  { _id: false }
);

const currentRunSchema = new Schema(
  {
    driver: {
      type: Schema.Types.ObjectId,
      ref: 'Driver',
      required: [true, 'Driver is required for an active run'],
    },
    reservedAt: {
      type: Date,
      default: null,
    },
    startedAt: {
      type: Date,
      default: null,
    },
    startMileage: {
      type: Number,
      min: [0, 'Start mileage cannot be negative'],
      default: null,
    },
    startFuelLevel: {
      type: Number,
      min: [0, 'Start fuel level cannot be < 0'],
      max: [100, 'Start fuel level cannot be > 100'],
      default: null,
    },
  },
  { _id: false }
);

const tripHistoryItemSchema = new Schema(
  {
    driver: {
      type: Schema.Types.ObjectId,
      ref: 'Driver',
      required: [true, 'Driver reference is required in trip history'],
    },
    reservedAt: {
      type: Date,
      default: null,
    },
    startedAt: {
      type: Date,
      required: [true, 'Trip start time is required'],
    },
    endedAt: {
      type: Date,
      required: [true, 'Trip end time is required'],
    },
    startMileage: {
      type: Number,
      required: [true, 'Start mileage is required'],
      min: [0, 'Start mileage cannot be negative'],
    },
    endMileage: {
      type: Number,
      required: [true, 'End mileage is required'],
      min: [0, 'End mileage cannot be negative'],
    },
    startFuelLevel: {
      type: Number,
      required: [true, 'Start fuel level is required'],
      min: [0, 'Start fuel level cannot be < 0'],
      max: [100, 'Start fuel level cannot be > 100'],
    },
    endFuelLevel: {
      type: Number,
      required: [true, 'End fuel level is required'],
      min: [0, 'End fuel level cannot be < 0'],
      max: [100, 'End fuel level cannot be > 100'],
    },
  },
  {
    _id: true,
    timestamps: false,
  }
);

const carSchema = new Schema(
  {
    vin: {
      type: String,
      required: [true, 'VIN is required'],
      unique: true,
      trim: true,
      uppercase: true,
      match: [/^[A-HJ-NPR-Z0-9]{17}$/, 'VIN must be a valid 17-character code'],
    },
    registrationNumber: {
      type: String,
      required: [true, 'Registration number is required'],
      unique: true,
      trim: true,
      uppercase: true,
      minlength: [3, 'Registration number is too short'],
      maxlength: [20, 'Registration number is too long'],
    },
    productionInfo: {
      type: productionInfoSchema,
      required: [true, 'Production info is required'],
    }, 
    status: {
      type: String,
      required: [true, 'Status is required'],
      enum: {
        values: CAR_STATUSES,
        message: `Status must be one of: ${CAR_STATUSES.join(', ')}`,
      },
      default: CAR_STATUS.FREE,
    },
    fuelLevel: {
      type: Number,
      required: [true, 'Fuel level is required'],
      min: [0, 'Fuel level cannot be less than 0'],
      max: [100, 'Fuel level cannot be more than 100'],
      default: 100,
    }, 
    mileage: {
      type: Number,
      required: [true, 'Mileage is required'],
      min: [0, 'Mileage cannot be negative'],
      default: 0,
    }, 
    location: {
      type: geoPointSchema,
      required: [true, 'Location is required'],
    },
    currentRun: {
      type: currentRunSchema,
      default: null,  
    },
    tripsHistory: {
      type: [tripHistoryItemSchema],
      default: [],
    }
  },
  {
    timestamps: true,
  }
);

carSchema.index({status: 1});
carSchema.index({location: '2dsphere'});

export const Car = model('Car', carSchema);