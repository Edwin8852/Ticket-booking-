const express = require('express');
const bookingController = require('./booking.controller');
const authMiddleware = require('../../shared/middleware/auth.middleware');
const { bookingValidationRules, validate } = require('../../shared/middleware/bookingValidator');

const router = express.Router();

// All booking routes require authentication
router.use(authMiddleware);

router.post('/create', bookingValidationRules(), validate, bookingController.createBooking);
router.get('/history', bookingController.getHistory);
router.get('/:id', bookingController.getBooking);
router.get('/check/:pnr', bookingController.checkPnr);
router.post('/cancel/:bookingId', bookingController.cancelBooking);

module.exports = router;
