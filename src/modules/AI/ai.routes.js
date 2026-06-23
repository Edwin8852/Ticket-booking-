const express = require('express');
const aiController = require('./ai.controller');
const authMiddleware = require('../../shared/middleware/auth.middleware');

const router = express.Router();

// The AI chat could be public or protected. We'll protect it for personalized recommendations.
router.use(authMiddleware);

router.post('/chat', aiController.processChat);
router.post('/recommend', aiController.recommend);
router.post('/planner', aiController.planner);
router.post('/compare', aiController.compare);

module.exports = router;
