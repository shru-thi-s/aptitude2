const express = require('express');
const router = express.Router();
const moduleController = require('../controllers/moduleController');
const learningUnitController = require('../controllers/learningUnitController');
const { validate } = require('../middlewares/validateRequest');
const { mongoIdValidator, moduleIdValidator } = require('../utils/validators');

/**
 * Public Module Routes
 * These routes are accessible to all users (including unauthenticated)
 * Only returns published modules
 * Base path: /api/v1/modules
 */

// Get single published module by ID
router.get('/:id', ...mongoIdValidator, validate, moduleController.getPublishedModuleById);

// Get published learning units for a module (nested route)
router.get('/:moduleId/units', learningUnitController.getPublishedUnitsByModule);

module.exports = router;
