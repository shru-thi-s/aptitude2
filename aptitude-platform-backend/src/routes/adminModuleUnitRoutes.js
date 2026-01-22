const express = require('express');
const router = express.Router({ mergeParams: true });
const learningUnitController = require('../controllers/learningUnitController');
const { protect } = require('../middlewares/authMiddleware');
const { requireRole } = require('../middlewares/roleMiddleware');
const { validate } = require('../middlewares/validateRequest');

// All admin routes require authentication and admin role
router.use(protect);
router.use(requireRole(['admin']));

// Module-unit relationship routes
router.get('/', learningUnitController.getUnitsByModule);
router.post('/', validate, learningUnitController.addUnitToModule);
router.put('/:unitId', validate, learningUnitController.updateModuleUnit);
router.delete('/:unitId', learningUnitController.removeUnitFromModule);
router.patch('/:unitId/order', validate, learningUnitController.updateUnitOrderInModule);

module.exports = router;
