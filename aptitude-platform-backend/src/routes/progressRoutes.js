const express = require('express');
const router = express.Router();
const progressController = require('../controllers/progressController');
const { protect } = require('../middlewares/authMiddleware');

// All routes are protected
router.get('/', protect, progressController.getUserProgress);
router.get('/summary', protect, progressController.getProgressSummary);
router.get('/domains', protect, progressController.getDomainProgress);
router.get('/recommendations', protect, progressController.getRecommendations);
router.get('/topic/:topicId', protect, progressController.getProgressByTopic);
router.put('/', protect, progressController.updateProgress);

module.exports = router;
