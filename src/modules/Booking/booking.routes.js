const express = require('express');
const bookingController = require('./booking.controller');
const { protect } = require('../../shared/middleware/authMiddleware');
const { bookingValidationRules, validate } = require('../../shared/middleware/bookingValidator');

const router = express.Router();

// All booking routes require authentication
router.use(protect);

router.post('/create', bookingValidationRules(), validate, bookingController.createBooking);
router.get('/history', bookingController.getHistory);
router.get('/:id', bookingController.getBooking);
router.get('/check/:pnr', bookingController.checkPnr);

module.exports = router;
