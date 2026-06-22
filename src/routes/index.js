const express = require('express');
const router = express.Router();

const authRoutes = require('../modules/Auth/auth.routes');

const userRoutes = require('../modules/User/user.routes');
const bookingRoutes = require('../modules/Booking/booking.routes');
const trainRoutes = require('../modules/Train/train.routes');
const busRoutes = require('../modules/Bus/bus.routes');
const flightRoutes = require('../modules/Flight/flight.routes');
const paymentRoutes = require('../modules/Payment/payment.routes');
const ticketRoutes = require('../modules/Ticket/ticket.routes');
const aiRoutes = require('../modules/AI/ai.routes');
const testRoutes = require('../modules/Test/test.routes');

// Mount routes
router.use('/auth', authRoutes);
router.use('/user', userRoutes);
router.use('/booking', bookingRoutes);
router.use('/search/train', trainRoutes);
router.use('/search/bus', busRoutes);
router.use('/search/flight', flightRoutes);
router.use('/payment', paymentRoutes);
router.use('/ticket', ticketRoutes);
router.use('/ai', aiRoutes);
router.use('/test', testRoutes);
// router.use('/ai', aiRoutes);
// etc.

module.exports = router;
