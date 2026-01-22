const learningUnitService = require('../services/learningUnitService');
const { asyncHandler } = require('../utils/helpers');

/**
 * LearningUnit Controller - Handles all learning unit HTTP requests
 */

// ==================== ADMIN ENDPOINTS ====================

// @desc    Create a new learning unit
// @route   POST /api/v1/admin/modules/:moduleId/units
// @access  Private/Admin
exports.createUnit = asyncHandler(async (req, res) => {
  const unit = await learningUnitService.createLearningUnit(
    req.params.moduleId,
    req.body,
    req.user._id
  );

  res.status(201).json({
    status: 'success',
    message: 'Learning unit created successfully',
    data: { unit }
  });
});

// @desc    Get all learning units for a module (admin view)
// @route   GET /api/v1/admin/modules/:moduleId/units
// @access  Private/Admin
exports.getUnitsByModule = asyncHandler(async (req, res) => {
  const { includeInactive, status, difficulty, search } = req.query;

  const units = await learningUnitService.getUnitsByModule(req.params.moduleId, {
    includeInactive: includeInactive === 'true',
    status,
    difficulty,
    search
  });

  res.status(200).json({
    status: 'success',
    results: units.length,
    data: { units }
  });
});

// @desc    Get single learning unit by ID (admin view)
// @route   GET /api/v1/admin/units/:id
// @access  Private/Admin
exports.getUnitById = asyncHandler(async (req, res) => {
  const unit = await learningUnitService.getUnitById(req.params.id, true);

  res.status(200).json({
    status: 'success',
    data: { unit }
  });
});

// @desc    Update learning unit
// @route   PUT /api/v1/admin/units/:id
// @access  Private/Admin
exports.updateUnit = asyncHandler(async (req, res) => {
  const unit = await learningUnitService.updateUnit(
    req.params.id,
    req.body,
    req.user._id
  );

  res.status(200).json({
    status: 'success',
    message: 'Learning unit updated successfully',
    data: { unit }
  });
});

// @desc    Publish learning unit
// @route   PATCH /api/v1/admin/units/:id/publish
// @access  Private/Admin
exports.publishUnit = asyncHandler(async (req, res) => {
  const unit = await learningUnitService.publishUnit(req.params.id, req.user._id);

  res.status(200).json({
    status: 'success',
    message: 'Learning unit published successfully',
    data: { unit }
  });
});

// @desc    Unpublish learning unit
// @route   PATCH /api/v1/admin/units/:id/unpublish
// @access  Private/Admin
exports.unpublishUnit = asyncHandler(async (req, res) => {
  const unit = await learningUnitService.unpublishUnit(req.params.id, req.user._id);

  res.status(200).json({
    status: 'success',
    message: 'Learning unit unpublished successfully',
    data: { unit }
  });
});

// @desc    Reorder learning units within a module
// @route   PATCH /api/v1/admin/modules/:moduleId/units/reorder
// @access  Private/Admin
exports.reorderUnits = asyncHandler(async (req, res) => {
  const { unitOrders } = req.body;

  if (!Array.isArray(unitOrders) || unitOrders.length === 0) {
    return res.status(400).json({
      status: 'error',
      message: 'unitOrders must be a non-empty array'
    });
  }

  const units = await learningUnitService.reorderUnits(
    req.params.moduleId,
    unitOrders,
    req.user._id
  );

  res.status(200).json({
    status: 'success',
    message: 'Learning units reordered successfully',
    data: { units }
  });
});

// @desc    Delete learning unit (soft delete)
// @route   DELETE /api/v1/admin/units/:id
// @access  Private/Admin
exports.deleteUnit = asyncHandler(async (req, res) => {
  await learningUnitService.deleteUnit(req.params.id, req.user._id);

  res.status(200).json({
    status: 'success',
    message: 'Learning unit deleted successfully'
  });
});

// @desc    Permanently delete learning unit
// @route   DELETE /api/v1/admin/units/:id/permanent
// @access  Private/Admin
exports.hardDeleteUnit = asyncHandler(async (req, res) => {
  await learningUnitService.hardDeleteUnit(req.params.id);

  res.status(200).json({
    status: 'success',
    message: 'Learning unit permanently deleted'
  });
});

// @desc    Add formulas to learning unit
// @route   POST /api/v1/admin/units/:id/formulas
// @access  Private/Admin
exports.addFormulas = asyncHandler(async (req, res) => {
  const { formulas } = req.body;

  if (!Array.isArray(formulas) || formulas.length === 0) {
    return res.status(400).json({
      status: 'error',
      message: 'formulas must be a non-empty array'
    });
  }

  const unit = await learningUnitService.addFormulas(
    req.params.id,
    formulas,
    req.user._id
  );

  res.status(200).json({
    status: 'success',
    message: 'Formulas added successfully',
    data: { unit }
  });
});

// @desc    Update all formulas in learning unit
// @route   PUT /api/v1/admin/units/:id/formulas
// @access  Private/Admin
exports.updateFormulas = asyncHandler(async (req, res) => {
  const { formulas } = req.body;

  if (!Array.isArray(formulas)) {
    return res.status(400).json({
      status: 'error',
      message: 'formulas must be an array'
    });
  }

  const unit = await learningUnitService.updateFormulas(
    req.params.id,
    formulas,
    req.user._id
  );

  res.status(200).json({
    status: 'success',
    message: 'Formulas updated successfully',
    data: { unit }
  });
});

// @desc    Add shortcuts to learning unit
// @route   POST /api/v1/admin/units/:id/shortcuts
// @access  Private/Admin
exports.addShortcuts = asyncHandler(async (req, res) => {
  const { shortcuts } = req.body;

  if (!Array.isArray(shortcuts) || shortcuts.length === 0) {
    return res.status(400).json({
      status: 'error',
      message: 'shortcuts must be a non-empty array'
    });
  }

  const unit = await learningUnitService.addShortcuts(
    req.params.id,
    shortcuts,
    req.user._id
  );

  res.status(200).json({
    status: 'success',
    message: 'Shortcuts added successfully',
    data: { unit }
  });
});

// @desc    Update all shortcuts in learning unit
// @route   PUT /api/v1/admin/units/:id/shortcuts
// @access  Private/Admin
exports.updateShortcuts = asyncHandler(async (req, res) => {
  const { shortcuts } = req.body;

  if (!Array.isArray(shortcuts)) {
    return res.status(400).json({
      status: 'error',
      message: 'shortcuts must be an array'
    });
  }

  const unit = await learningUnitService.updateShortcuts(
    req.params.id,
    shortcuts,
    req.user._id
  );

  res.status(200).json({
    status: 'success',
    message: 'Shortcuts updated successfully',
    data: { unit }
  });
});

// @desc    Add examples to learning unit
// @route   POST /api/v1/admin/units/:id/examples
// @access  Private/Admin
exports.addExamples = asyncHandler(async (req, res) => {
  const { examples } = req.body;

  if (!Array.isArray(examples) || examples.length === 0) {
    return res.status(400).json({
      status: 'error',
      message: 'examples must be a non-empty array'
    });
  }

  const unit = await learningUnitService.addExamples(
    req.params.id,
    examples,
    req.user._id
  );

  res.status(200).json({
    status: 'success',
    message: 'Examples added successfully',
    data: { unit }
  });
});

// @desc    Update all examples in learning unit
// @route   PUT /api/v1/admin/units/:id/examples
// @access  Private/Admin
exports.updateExamples = asyncHandler(async (req, res) => {
  const { examples } = req.body;

  if (!Array.isArray(examples)) {
    return res.status(400).json({
      status: 'error',
      message: 'examples must be an array'
    });
  }

  const unit = await learningUnitService.updateExamples(
    req.params.id,
    examples,
    req.user._id
  );

  res.status(200).json({
    status: 'success',
    message: 'Examples updated successfully',
    data: { unit }
  });
});

// @desc    Set related units
// @route   PUT /api/v1/admin/units/:id/related
// @access  Private/Admin
exports.setRelatedUnits = asyncHandler(async (req, res) => {
  const { relatedUnitIds } = req.body;

  if (!Array.isArray(relatedUnitIds)) {
    return res.status(400).json({
      status: 'error',
      message: 'relatedUnitIds must be an array'
    });
  }

  const unit = await learningUnitService.setRelatedUnits(
    req.params.id,
    relatedUnitIds,
    req.user._id
  );

  res.status(200).json({
    status: 'success',
    message: 'Related units updated successfully',
    data: { unit }
  });
});

// @desc    Get learning unit statistics for a module
// @route   GET /api/v1/admin/modules/:moduleId/units/stats
// @access  Private/Admin
exports.getUnitStats = asyncHandler(async (req, res) => {
  const stats = await learningUnitService.getUnitStats(req.params.moduleId);

  res.status(200).json({
    status: 'success',
    data: { stats }
  });
});

// @desc    Bulk publish all draft units in a module
// @route   PATCH /api/v1/admin/modules/:moduleId/units/bulk-publish
// @access  Private/Admin
exports.bulkPublishUnits = asyncHandler(async (req, res) => {
  const result = await learningUnitService.bulkPublishUnits(
    req.params.moduleId,
    req.user._id
  );

  res.status(200).json({
    status: 'success',
    message: result.message,
    data: result
  });
});

// ==================== PUBLIC/STUDENT ENDPOINTS ====================

// @desc    Get published learning units for a module (student view)
// @route   GET /api/v1/modules/:moduleId/units
// @access  Public
exports.getPublishedUnitsByModule = asyncHandler(async (req, res) => {
  const units = await learningUnitService.getPublishedUnitsByModule(req.params.moduleId);

  res.status(200).json({
    status: 'success',
    results: units.length,
    data: { units }
  });
});

// @desc    Get single published learning unit by ID (student view)
// @route   GET /api/v1/units/:id
// @access  Public
exports.getPublishedUnitById = asyncHandler(async (req, res) => {
  const unit = await learningUnitService.getUnitById(req.params.id, false);

  res.status(200).json({
    status: 'success',
    data: { unit }
  });
});
