const express = require('express');
const router = express.Router();
const { getLearningContent } = require('../controllers/learningContentController');
const { protect } = require('../middlewares/authMiddleware');

// All routes are protected
router.use(protect);

// GET /api/v1/learning-content/:topicId?level=basic
router.get('/:topicId', getLearningContent);

module.exports = router;
