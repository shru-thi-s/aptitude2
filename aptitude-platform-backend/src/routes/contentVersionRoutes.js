const express = require('express');
const router = express.Router();
const contentVersionController = require('../controllers/contentVersionController');
const { protect } = require('../middlewares/authMiddleware');
const { isAdmin, isAdminOrInstructor } = require('../middlewares/roleMiddleware');
const { validate } = require('../middlewares/validateRequest');
const { body, param, query } = require('express-validator');

// Validators
const createVersionValidator = [
  body('documentId')
    .notEmpty().withMessage('documentId is required')
    .isMongoId().withMessage('Invalid documentId format'),
  body('documentType')
    .notEmpty().withMessage('documentType is required')
    .isIn(['LearningUnit', 'Module', 'Course']).withMessage('documentType must be LearningUnit, Module, or Course'),
  body('changeType')
    .optional()
    .isIn(['major', 'minor', 'patch']).withMessage('changeType must be major, minor, or patch'),
  body('label')
    .optional()
    .trim()
    .isLength({ max: 100 }).withMessage('Label cannot exceed 100 characters'),
  body('changeDescription')
    .optional()
    .trim()
    .isLength({ max: 1000 }).withMessage('Description cannot exceed 1000 characters'),
  body('publish')
    .optional()
    .isBoolean().withMessage('publish must be a boolean')
];

const documentParamsValidator = [
  param('documentType')
    .isIn(['LearningUnit', 'Module', 'Course']).withMessage('Invalid document type'),
  param('documentId')
    .isMongoId().withMessage('Invalid document ID')
];

const versionParamValidator = [
  param('version')
    .isInt({ min: 1 }).withMessage('Version must be a positive integer')
];

// All routes require authentication
router.use(protect);
router.use(isAdminOrInstructor);

// Statistics and maintenance (admin only)
router.get('/stats', contentVersionController.getVersionStats);
router.delete('/cleanup', isAdmin, contentVersionController.cleanupDrafts);

// Create new version
router.post(
  '/',
  createVersionValidator,
  validate,
  contentVersionController.createVersion
);

// Get version history for a document
router.get(
  '/:documentType/:documentId',
  documentParamsValidator,
  validate,
  contentVersionController.getVersionHistory
);

// Get current published version
router.get(
  '/:documentType/:documentId/current',
  documentParamsValidator,
  validate,
  contentVersionController.getCurrentVersion
);

// Compare two versions
router.get(
  '/:documentType/:documentId/compare',
  documentParamsValidator,
  [
    query('version1').isInt({ min: 1 }).withMessage('version1 is required'),
    query('version2').isInt({ min: 1 }).withMessage('version2 is required')
  ],
  validate,
  contentVersionController.compareVersions
);

// Get specific version
router.get(
  '/:documentType/:documentId/:version',
  documentParamsValidator,
  versionParamValidator,
  validate,
  contentVersionController.getVersion
);

// Publish a version (admin only)
router.patch(
  '/:documentType/:documentId/:version/publish',
  isAdmin,
  documentParamsValidator,
  versionParamValidator,
  validate,
  contentVersionController.publishVersion
);

// Restore a version (admin only)
router.post(
  '/:documentType/:documentId/:version/restore',
  isAdmin,
  documentParamsValidator,
  versionParamValidator,
  validate,
  contentVersionController.restoreVersion
);

// Get affected users (admin only)
router.get(
  '/:documentType/:documentId/:version/affected-users',
  isAdmin,
  documentParamsValidator,
  versionParamValidator,
  validate,
  contentVersionController.getAffectedUsers
);

module.exports = router;
