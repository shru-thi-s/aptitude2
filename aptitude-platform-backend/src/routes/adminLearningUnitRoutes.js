const express = require('express');
const router = express.Router();
const learningUnitController = require('../controllers/learningUnitController');
const { protect } = require('../middlewares/authMiddleware');
const { requireRole } = require('../middlewares/roleMiddleware');
const { validate } = require('../middlewares/validateRequest');
const { createLearningUnitValidator, updateLearningUnitValidator } = require('../utils/validators');

// All admin routes require authentication and admin role
router.use(protect);
router.use(requireRole(['admin']));

// Learning unit management routes
router.get('/', learningUnitController.getAllLearningUnits);
router.get('/:id', learningUnitController.getLearningUnitById);
router.post('/', ...createLearningUnitValidator, validate, learningUnitController.createLearningUnit);
router.put('/:id', ...updateLearningUnitValidator, validate, learningUnitController.updateLearningUnit);
router.delete('/:id', learningUnitController.deleteLearningUnit);

// Learning unit status management
router.patch('/:id/publish', learningUnitController.publishLearningUnit);
router.patch('/:id/unpublish', learningUnitController.unpublishLearningUnit);
router.patch('/:id/archive', learningUnitController.archiveLearningUnit);

// Learning unit statistics
router.get('/:id/stats', learningUnitController.getLearningUnitStats);
router.get('/stats/overview', learningUnitController.getLearningUnitsOverview);

module.exports = router;
