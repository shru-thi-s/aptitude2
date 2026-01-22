const express = require('express');
const router = express.Router({ mergeParams: true });
const courseController = require('../controllers/courseController');
const { protect } = require('../middlewares/authMiddleware');
const { requireRole } = require('../middlewares/roleMiddleware');
const { validate } = require('../middlewares/validateRequest');

// All admin routes require authentication and admin role
router.use(protect);
router.use(requireRole(['admin']));

// Course-module relationship routes
router.get('/', courseController.getCourseModules);
router.post('/', validate, courseController.addModuleToCourse);
router.put('/:moduleId', validate, courseController.updateCourseModule);
router.delete('/:moduleId', courseController.removeModuleFromCourse);
router.patch('/:moduleId/order', validate, courseController.updateModuleOrderInCourse);

module.exports = router;
