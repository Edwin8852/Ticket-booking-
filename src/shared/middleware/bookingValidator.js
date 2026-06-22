const { body, validationResult } = require('express-validator');

const bookingValidationRules = () => {
  return [
    body('transportType')
      .trim()
      .customSanitizer(value => value ? value.charAt(0).toUpperCase() + value.slice(1).toLowerCase() : value)
      .isIn(['Train', 'Bus', 'Flight']).withMessage('transportType must be Train, Bus, or Flight'),
    body('transportId').isUUID().withMessage('transportId must be a valid UUID'),
    body('passengerDetails').isArray({ min: 1 }).withMessage('passengerDetails must be a non-empty array'),
    body('passengerDetails.*.name').notEmpty().withMessage('Passenger name is required'),
    body('passengerDetails.*.age').isNumeric().withMessage('Passenger age must be a number'),
    body('passengerDetails.*.gender').notEmpty().withMessage('Passenger gender is required')
  ];
};

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (errors.isEmpty()) {
    return next();
  }
  return res.status(400).json({
    status: 'error',
    message: 'Validation failed',
    errors: errors.array()
  });
};

module.exports = {
  bookingValidationRules,
  validate
};
