const express = require('express');
const flightController = require('./flight.controller');
const { searchValidationRules, validate } = require('../../shared/middleware/searchValidator');

const router = express.Router();

// Public route for searching flights
router.post('/', searchValidationRules(), validate, flightController.searchFlights);

module.exports = router;
