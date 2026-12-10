import {Schema, model} from "mongoose";

const driverSchema = new Schema(
  {
    licenseNumber: {
      type: String,
      required: [true, 'License number is required'],
      unique: true,
      trim: true,
      uppercase: true,
      minlength: [4, 'License number is too short'],
      maxlength: [30, 'License number is too long'],
    },
    firstName: {
      type: String,
      required: [true, 'First name is required'],
      trim: true,
      minlength: [2, 'First name must be at least 2 characters'],
      maxlength: [60, 'First name is too long'],
    },
    lastName: {
      type: String,
      required: [true, 'Last name is required'],
      trim: true,
      minlength: [2, 'Last name must be at least 2 characters'],
      maxlength: [60, 'Last name is too long'],
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      unique: true,
      trim: true,
      set: (v) => (typeof v === 'string' ? v.replace(/[\s\-()]/g, '') : v),
      match: [/^\+?[0-9]{7,20}$/, 'Phone number format is invalid'],
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
      unique: true,
      sparse: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Email format is invalid'],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    activeCar: {
      type: Schema.Types.ObjectId,
      ref: 'Car',
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

driverSchema.index(
  { activeCar: 1 },
  {
    unique: true,
    partialFilterExpression: { activeCar: { $type: 'objectId' } },
  }
);

export const Driver = model('Driver', driverSchema);