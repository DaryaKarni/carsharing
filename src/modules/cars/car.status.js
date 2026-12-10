
export const CAR_STATUS = Object.freeze({
  FREE: 'Free',
  RESERVED: 'Reserved',
  IN_USE: 'In Use',
  UNAVAILABLE: 'Unavailable',
  IN_SERVICE: 'In Service',
});

export const CAR_STATUSES = Object.freeze(Object.values(CAR_STATUS));

export const BLOCKED_BOOKING_STATUSES = Object.freeze([
  CAR_STATUS.RESERVED,
  CAR_STATUS.IN_USE,
  CAR_STATUS.UNAVAILABLE,
  CAR_STATUS.IN_SERVICE,
])