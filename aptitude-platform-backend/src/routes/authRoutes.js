const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { protect } = require('../middlewares/authMiddleware');
const { validate } = require('../middlewares/validateRequest');
const { registerValidator, loginValidator } = require('../utils/validators');


// Public routes
router.post('/register', ...registerValidator, validate, authController.register);
router.post('/login', ...loginValidator, validate, authController.login);
router.post('/admin-login', authController.adminLogin);

// Protected routes
router.get('/me', protect, authController.getMe);
router.put('/profile', protect, authController.updateProfile);
router.post('/logout', protect, authController.logout);

module.exports = router;
