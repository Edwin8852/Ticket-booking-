const express = require('express');
const paymentController = require('./payment.controller');
const authMiddleware = require('../../shared/middleware/auth.middleware');

const router = express.Router();

router.use(authMiddleware);

// Replaced Razorpay /create and /verify with a single dummy endpoint
router.post('/simulate', paymentController.simulatePayment);

module.exports = router;
