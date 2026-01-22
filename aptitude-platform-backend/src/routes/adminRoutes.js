const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { protect } = require('../middlewares/authMiddleware');
const { requireRole } = require('../middlewares/roleMiddleware');
const { validate } = require('../middlewares/validateRequest');
const {
  adminCreateUserValidator
} = require('../utils/validators');

// All admin routes require authentication and admin role
router.use(protect);
router.use(requireRole(['admin']));


// Dashboard stats (for frontend dashboard)
const adminStatsController = require('../controllers/adminStatsController');
router.get('/stats', adminStatsController);

// User management routes
router.get('/users', adminController.getAllUsers);
router.get('/users/:id', adminController.getUserById);
router.post('/users', ...adminCreateUserValidator, validate, adminController.createUser);
router.delete('/users/:id', adminController.deleteUser);

module.exports = router;
