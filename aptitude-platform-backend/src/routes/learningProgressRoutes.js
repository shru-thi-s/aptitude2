const express = require('express');
const router = express.Router();
const learningProgressController = require('../controllers/learningProgressController');
const { protect } = require('../middlewares/authMiddleware');
const { validate } = require('../middlewares/validateRequest');
const {
  mongoIdValidator,
  updateReadingProgressValidator,
  updateTimeSpentValidator,
  sectionParamValidator,
  noteValidator,
  noteIndexValidator
} = require('../utils/validators');

// All routes require authentication
router.use(protect);

// Overview routes
router.get('/overview', learningProgressController.getLearningOverview);
router.get('/bookmarks', learningProgressController.getBookmarkedUnits);

// Module-level progress
router.get('/modules/:moduleId', learningProgressController.getModuleProgress);
router.get('/modules/:moduleId/mcq-eligibility', learningProgressController.checkModuleMCQEligibility);

// Topic-level MCQ eligibility (legacy)
router.get('/topics/:topicId/mcq-eligibility', learningProgressController.checkTopicMCQEligibility);

// Unit-level progress
router.get('/units/:unitId', learningProgressController.getUnitProgress);
router.post('/units/:unitId/start', learningProgressController.startLearning);
router.patch(
  '/units/:unitId/reading',
  updateReadingProgressValidator,
  validate,
  learningProgressController.updateReadingProgress
);
router.patch(
  '/units/:unitId/sections/:section',
  sectionParamValidator,
  validate,
  learningProgressController.markSectionCompleted
);
router.post('/units/:unitId/complete', learningProgressController.markUnitCompleted);
router.patch(
  '/units/:unitId/time',
  updateTimeSpentValidator,
  validate,
  learningProgressController.updateTimeSpent
);
router.post('/units/:unitId/bookmark', learningProgressController.toggleBookmark);
router.post(
  '/units/:unitId/notes',
  noteValidator,
  validate,
  learningProgressController.addNote
);
router.delete(
  '/units/:unitId/notes/:noteIndex',
  noteIndexValidator,
  validate,
  learningProgressController.deleteNote
);
router.get('/units/:unitId/mcq-eligibility', learningProgressController.checkMCQEligibility);
router.delete('/units/:unitId', learningProgressController.resetProgress);

module.exports = router;
