const express = require('express');
const router = express.Router();
const learningUnitController = require('../controllers/learningUnitController');
const { validate } = require('../middlewares/validateRequest');
const { mongoIdValidator } = require('../utils/validators');

/**
 * Public Learning Unit Routes
 * These routes are accessible to all users (including unauthenticated)
 * Only returns published units
 * Base path: /api/v1/units
 */

// Get single published learning unit by ID
router.get('/:id', ...mongoIdValidator, validate, learningUnitController.getPublishedUnitById);

module.exports = router;
