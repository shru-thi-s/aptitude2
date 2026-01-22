const express = require('express');
const router = express.Router();
const questionController = require('../controllers/questionController');
const { protect } = require('../middlewares/authMiddleware');
const { isAdminOrInstructor, isAdmin } = require('../middlewares/roleMiddleware');
const { validate } = require('../middlewares/validateRequest');
const { 
  requireLearningForTopic,
  requireLearningForModule,
  requireLearningForUnit,
  suggestLearningFirst 
} = require('../middlewares/learningGuardMiddleware');
const {
  createQuestionValidator,
  mongoIdValidator,
  paginationValidator
} = require('../utils/validators');

// Protected routes requiring learning completion
// Changed from public to protected with learning guard
router.get(
  '/random',
  protect,
  suggestLearningFirst, // Soft check - warns but allows
  questionController.getRandomQuestions
);

// Legacy topic-based route
router.get(
  '/topic/:topicId/level/:level',
  protect,
  requireLearningForTopic, // Strict check - blocks if learning not completed
  questionController.getQuestionsByTopicAndLevel
);

// New module-based route
router.get(
  '/module/:moduleId',
  protect,
  requireLearningForModule, // Strict check - requires module learning completion
  questionController.getQuestionsByModule
);

// New unit-based route
router.get(
  '/unit/:unitId',
  protect,
  requireLearningForUnit, // Strict check - requires unit learning completion
  questionController.getQuestionsByUnit
);

// Protected routes
router.get('/', protect, paginationValidator, validate, questionController.getAllQuestions);
router.get('/:id', protect, mongoIdValidator, validate, questionController.getQuestionById);

// Admin/Instructor routes
router.post(
  '/',
  protect,
  isAdminOrInstructor,
  createQuestionValidator,
  validate,
  questionController.createQuestion
);

router.put(
  '/:id',
  protect,
  isAdminOrInstructor,
  mongoIdValidator,
  validate,
  questionController.updateQuestion
);

// Admin only
router.delete(
  '/:id',
  protect,
  isAdmin,
  mongoIdValidator,
  validate,
  questionController.deleteQuestion
);

module.exports = router;
