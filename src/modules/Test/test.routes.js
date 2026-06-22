const express = require('express');
const testController = require('./test.controller');

const router = express.Router();

// Public route for testing email configuration
router.get('/email', testController.testEmail);

module.exports = router;
