const express = require('express');
const trainController = require('./train.controller');
const { searchValidationRules, validate } = require('../../shared/middleware/searchValidator');

const router = express.Router();

// Public route for searching trains
router.post('/', searchValidationRules(), validate, trainController.searchTrains);

module.exports = router;
