const express = require('express');
const router = express.Router();
const adminAnalyticsController = require('../controllers/adminAnalyticsController');
const { protect } = require('../middlewares/authMiddleware');
const { requireRole } = require('../middlewares/roleMiddleware');

// All admin routes require authentication and admin role
router.use(protect);
router.use(requireRole(['admin']));

// Analytics routes
router.get('/dashboard', adminAnalyticsController.getDashboardStats);
router.get('/users', adminAnalyticsController.getUserAnalytics);
router.get('/content', adminAnalyticsController.getContentAnalytics);
router.get('/performance', adminAnalyticsController.getPerformanceAnalytics);
router.get('/engagement', adminAnalyticsController.getEngagementAnalytics);
router.get('/reports/users', adminAnalyticsController.generateUserReport);
router.get('/reports/content', adminAnalyticsController.generateContentReport);
router.get('/reports/performance', adminAnalyticsController.generatePerformanceReport);

module.exports = router;
