const express = require('express');
const router = express.Router();
const topicController = require('../controllers/topicController');

// Public routes - no auth required
router.get('/', topicController.getAllTopics);
router.get('/:id', topicController.getTopicById);
router.get('/:id/questions', topicController.getQuestionsByTopicAndLevel);

module.exports = router;

module.exports = router;
