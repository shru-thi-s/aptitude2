const express = require('express');
const router = express.Router();
const courseController = require('../controllers/courseController');
const moduleController = require('../controllers/moduleController');
const { validate } = require('../middlewares/validateRequest');
const { mongoIdValidator, paginationValidator, courseIdValidator } = require('../utils/validators');

/**
 * Public Course Routes
 * These routes are accessible to all users (including unauthenticated)
 * Only returns published courses
 * Base path: /api/v1/courses
 */

// Get all published courses
router.get('/', ...paginationValidator, validate, courseController.getPublishedCourses);

// Get single published course by ID
router.get('/:id', ...mongoIdValidator, validate, courseController.getPublishedCourseById);

// Get published modules for a course (nested route)
router.get('/:courseId/modules', moduleController.getPublishedModulesByCourse);

module.exports = router;
