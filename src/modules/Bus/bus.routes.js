const express = require('express');
const busController = require('./bus.controller');
const { searchValidationRules, validate } = require('../../shared/middleware/searchValidator');

const router = express.Router();

// Public route for searching buses
router.post('/', searchValidationRules(), validate, busController.searchBuses);

module.exports = router;
