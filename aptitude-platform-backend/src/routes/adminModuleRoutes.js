const express = require('express');
const router = express.Router();
const moduleController = require('../controllers/moduleController');
const { protect } = require('../middlewares/authMiddleware');
const { requireRole } = require('../middlewares/roleMiddleware');
const { validate } = require('../middlewares/validateRequest');
const { createModuleValidator, updateModuleValidator } = require('../utils/validators');

// All admin routes require authentication and admin role
router.use(protect);
router.use(requireRole(['admin']));

// Module management routes
router.get('/', moduleController.getAllModules);
router.get('/:id', moduleController.getModuleById);
router.post('/', ...createModuleValidator, validate, moduleController.createModule);
router.put('/:id', ...updateModuleValidator, validate, moduleController.updateModule);
router.delete('/:id', moduleController.deleteModule);

// Module status management
router.patch('/:id/publish', moduleController.publishModule);
router.patch('/:id/unpublish', moduleController.unpublishModule);
router.patch('/:id/archive', moduleController.archiveModule);

// Module statistics
router.get('/:id/stats', moduleController.getModuleStats);
router.get('/stats/overview', moduleController.getModulesOverview);

module.exports = router;
