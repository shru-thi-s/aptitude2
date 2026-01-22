const express = require('express');
const router = express.Router();
const adminMCQController = require('../controllers/adminMCQController');
const { protect } = require('../middlewares/authMiddleware');
const { requireRole } = require('../middlewares/roleMiddleware');
const { validate } = require('../middlewares/validateRequest');
const { createQuestionValidator, updateQuestionValidator } = require('../utils/validators');

// All admin routes require authentication and admin role
router.use(protect);
router.use(requireRole(['admin']));


// MCQ management routes
router.get('/', adminMCQController.getAllQuestions);
router.get('/:id', adminMCQController.getQuestionById);
router.post('/', ...createQuestionValidator, validate, adminMCQController.createQuestion);
router.put('/:id', ...updateQuestionValidator, validate, adminMCQController.updateQuestion);
router.delete('/:id', adminMCQController.deleteQuestion);

// Fetch topics for question creation/editing
router.get('/topics/list', adminMCQController.getTopicsList);

// Bulk operations
router.post('/bulk', adminMCQController.bulkCreateQuestions);
router.put('/bulk', adminMCQController.bulkUpdateQuestions);
router.delete('/bulk', adminMCQController.bulkDeleteQuestions);

// Question statistics
router.get('/:id/stats', adminMCQController.getQuestionStats);
router.get('/stats/overview', adminMCQController.getQuestionsOverview);

module.exports = router;
