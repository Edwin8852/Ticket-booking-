const { body, query, validationResult } = require('express-validator');

const searchValidationRules = () => {
  return [
    body('source').notEmpty().withMessage('Source is required').isString().trim(),
    body('destination').notEmpty().withMessage('Destination is required').isString().trim(),
    body('travelDate').notEmpty().withMessage('Travel date is required').isISO8601().toDate(),
    body('minPrice').optional().isNumeric().withMessage('minPrice must be a number'),
    body('maxPrice').optional().isNumeric().withMessage('maxPrice must be a number'),
    body('sortBy').optional().isIn(['Lowest Price', 'Highest Price', 'Earliest Departure', 'Fastest Route'])
      .withMessage('Invalid sortBy value')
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
  searchValidationRules,
  validate
};
