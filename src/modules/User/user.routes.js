const express = require('express');
const userController = require('./user.controller');
const authMiddleware = require('../../shared/middleware/auth.middleware');

const router = express.Router();

// All user routes require authentication
router.use(authMiddleware);

router.get('/profile', userController.getProfile);
router.put('/profile', userController.updateProfile);
router.put('/change-password', userController.changePassword);
router.get('/my-trips', userController.getMyTrips);

module.exports = router;
