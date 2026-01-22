const moduleService = require('../services/moduleService');
const { asyncHandler } = require('../utils/helpers');

/**
 * Module Controller - Handles all module-related HTTP requests
 */

// ==================== ADMIN ENDPOINTS ====================

// @desc    Create a new module
// @route   POST /api/v1/admin/courses/:courseId/modules
// @access  Private/Admin
exports.createModule = asyncHandler(async (req, res) => {
  const module = await moduleService.createModule(
    req.params.courseId,
    req.body,
    req.user._id
  );

  res.status(201).json({
    status: 'success',
    message: 'Module created successfully',
    data: { module }
  });
});

// @desc    Get all modules for a course (admin view)
// @route   GET /api/v1/admin/courses/:courseId/modules
// @access  Private/Admin
exports.getModulesByCourse = asyncHandler(async (req, res) => {
  const { includeInactive, status, difficulty } = req.query;

  const modules = await moduleService.getModulesByCourse(req.params.courseId, {
    includeInactive: includeInactive === 'true',
    status,
    difficulty
  });

  res.status(200).json({
    status: 'success',
    results: modules.length,
    data: { modules }
  });
});

// @desc    Get single module by ID (admin view)
// @route   GET /api/v1/admin/modules/:id
// @access  Private/Admin
exports.getModuleById = asyncHandler(async (req, res) => {
  const module = await moduleService.getModuleById(req.params.id, true);

  res.status(200).json({
    status: 'success',
    data: { module }
  });
});

// @desc    Update module
// @route   PUT /api/v1/admin/modules/:id
// @access  Private/Admin
exports.updateModule = asyncHandler(async (req, res) => {
  const module = await moduleService.updateModule(
    req.params.id,
    req.body,
    req.user._id
  );

  res.status(200).json({
    status: 'success',
    message: 'Module updated successfully',
    data: { module }
  });
});

// @desc    Publish module
// @route   PATCH /api/v1/admin/modules/:id/publish
// @access  Private/Admin
exports.publishModule = asyncHandler(async (req, res) => {
  const module = await moduleService.publishModule(req.params.id, req.user._id);

  res.status(200).json({
    status: 'success',
    message: 'Module published successfully',
    data: { module }
  });
});

// @desc    Unpublish module
// @route   PATCH /api/v1/admin/modules/:id/unpublish
// @access  Private/Admin
exports.unpublishModule = asyncHandler(async (req, res) => {
  const module = await moduleService.unpublishModule(req.params.id, req.user._id);

  res.status(200).json({
    status: 'success',
    message: 'Module unpublished successfully',
    data: { module }
  });
});

// @desc    Reorder modules within a course
// @route   PATCH /api/v1/admin/courses/:courseId/modules/reorder
// @access  Private/Admin
exports.reorderModules = asyncHandler(async (req, res) => {
  const { moduleOrders } = req.body;

  if (!Array.isArray(moduleOrders) || moduleOrders.length === 0) {
    return res.status(400).json({
      status: 'error',
      message: 'moduleOrders must be a non-empty array'
    });
  }

  const modules = await moduleService.reorderModules(
    req.params.courseId,
    moduleOrders,
    req.user._id
  );

  res.status(200).json({
    status: 'success',
    message: 'Modules reordered successfully',
    data: { modules }
  });
});

// @desc    Delete module (soft delete)
// @route   DELETE /api/v1/admin/modules/:id
// @access  Private/Admin
exports.deleteModule = asyncHandler(async (req, res) => {
  await moduleService.deleteModule(req.params.id, req.user._id);

  res.status(200).json({
    status: 'success',
    message: 'Module deleted successfully'
  });
});

// @desc    Permanently delete module
// @route   DELETE /api/v1/admin/modules/:id/permanent
// @access  Private/Admin
exports.hardDeleteModule = asyncHandler(async (req, res) => {
  await moduleService.hardDeleteModule(req.params.id);

  res.status(200).json({
    status: 'success',
    message: 'Module permanently deleted'
  });
});

// @desc    Add topics to module
// @route   POST /api/v1/admin/modules/:id/topics
// @access  Private/Admin
exports.addTopicsToModule = asyncHandler(async (req, res) => {
  const { topicIds } = req.body;

  if (!Array.isArray(topicIds) || topicIds.length === 0) {
    return res.status(400).json({
      status: 'error',
      message: 'topicIds must be a non-empty array'
    });
  }

  const module = await moduleService.addTopicsToModule(
    req.params.id,
    topicIds,
    req.user._id
  );

  res.status(200).json({
    status: 'success',
    message: 'Topics added to module successfully',
    data: { module }
  });
});

// @desc    Remove topics from module
// @route   DELETE /api/v1/admin/modules/:id/topics
// @access  Private/Admin
exports.removeTopicsFromModule = asyncHandler(async (req, res) => {
  const { topicIds } = req.body;

  if (!Array.isArray(topicIds) || topicIds.length === 0) {
    return res.status(400).json({
      status: 'error',
      message: 'topicIds must be a non-empty array'
    });
  }

  const module = await moduleService.removeTopicsFromModule(
    req.params.id,
    topicIds,
    req.user._id
  );

  res.status(200).json({
    status: 'success',
    message: 'Topics removed from module successfully',
    data: { module }
  });
});

// @desc    Set module prerequisites
// @route   PUT /api/v1/admin/modules/:id/prerequisites
// @access  Private/Admin
exports.setPrerequisites = asyncHandler(async (req, res) => {
  const { prerequisiteIds } = req.body;

  if (!Array.isArray(prerequisiteIds)) {
    return res.status(400).json({
      status: 'error',
      message: 'prerequisiteIds must be an array'
    });
  }

  const module = await moduleService.setPrerequisites(
    req.params.id,
    prerequisiteIds,
    req.user._id
  );

  res.status(200).json({
    status: 'success',
    message: 'Prerequisites updated successfully',
    data: { module }
  });
});

// @desc    Get module statistics for a course
// @route   GET /api/v1/admin/courses/:courseId/modules/stats
// @access  Private/Admin
exports.getModuleStats = asyncHandler(async (req, res) => {
  const stats = await moduleService.getModuleStats(req.params.courseId);

  res.status(200).json({
    status: 'success',
    data: { stats }
  });
});

// ==================== PUBLIC/STUDENT ENDPOINTS ====================

// @desc    Get published modules for a course (student view)
// @route   GET /api/v1/courses/:courseId/modules
// @access  Public
exports.getPublishedModulesByCourse = asyncHandler(async (req, res) => {
  const modules = await moduleService.getPublishedModulesByCourse(req.params.courseId);

  res.status(200).json({
    status: 'success',
    results: modules.length,
    data: { modules }
  });
});

// @desc    Get single published module by ID (student view)
// @route   GET /api/v1/modules/:id
// @access  Public
exports.getPublishedModuleById = asyncHandler(async (req, res) => {
  const module = await moduleService.getModuleById(req.params.id, false);

  res.status(200).json({
    status: 'success',
    data: { module }
  });
});
