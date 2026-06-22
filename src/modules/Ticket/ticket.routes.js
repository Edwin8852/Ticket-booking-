const express = require('express');
const ticketController = require('./ticket.controller');
const authMiddleware = require('../../shared/middleware/auth.middleware');

const router = express.Router();

router.use(authMiddleware);

router.post('/generate/:bookingId', ticketController.generateTicket);
router.get('/view/:id', ticketController.viewTicket);
router.get('/download/:id', ticketController.downloadTicket);

module.exports = router;
