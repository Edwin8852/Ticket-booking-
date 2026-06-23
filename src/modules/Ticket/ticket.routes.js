const express = require('express');
const ticketController = require('./ticket.controller');
const authMiddleware = require('../../shared/middleware/auth.middleware');

const router = express.Router();

router.use(authMiddleware);

router.post('/generate/:bookingId', ticketController.generateTicket);
router.get('/view/:ticketNumber', ticketController.viewTicket);
router.get('/download/:ticketNumber', ticketController.downloadTicket);
router.post('/resend-email', ticketController.resendEmail);

module.exports = router;
