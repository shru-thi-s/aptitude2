const express = require('express');
const router = express.Router();
const attemptController = require('../controllers/attemptController');
const { protect } = require('../middlewares/authMiddleware');
const { suggestLearningFirst } = require('../middlewares/learningGuardMiddleware');

// All routes are protected
router.use(protect);

// POST /api/v1/attempts - Submit an attempt
// Note: Learning guard can be added here if strict enforcement is needed
router.post('/', suggestLearningFirst, attemptController.submitAttempt);

// GET /api/v1/attempts/summary?topicId=&level= - Get summary for topic/level
router.get('/summary', attemptController.getAttemptSummary);

// GET /api/v1/attempts - Get user's attempt history
router.get('/', attemptController.getUserAttempts);

// GET /api/v1/attempts/statistics - Get overall statistics
router.get('/statistics', attemptController.getAttemptStatistics);

module.exports = router;
