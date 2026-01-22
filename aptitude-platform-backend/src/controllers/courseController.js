const courseService = require('../services/courseService');
const { asyncHandler } = require('../utils/helpers');

/**
 * Course Controller - Handles all course-related HTTP requests
 */

// ==================== ADMIN ENDPOINTS ====================

// @desc    Create a new course
// @route   POST /api/v1/admin/courses
// @access  Private/Admin
exports.createCourse = asyncHandler(async (req, res) => {
  const course = await courseService.createCourse(req.body, req.user._id);

  res.status(201).json({
    status: 'success',
    message: 'Course created successfully',
    data: { course }
  });
});

// @desc    Get all courses (admin view - includes drafts)
// @route   GET /api/v1/admin/courses
// @access  Private/Admin
exports.getAllCourses = asyncHandler(async (req, res) => {
  const {
    page,
    limit,
    status,
    category,
    difficulty,
    search,
    sortBy,
    sortOrder,
    includeInactive
  } = req.query;

  const result = await courseService.getAllCourses({
    page: parseInt(page) || 1,
    limit: parseInt(limit) || 20,
    status,
    category,
    difficulty,
    search,
    sortBy,
    sortOrder,
    includeInactive: includeInactive === 'true'
  });

  res.status(200).json({
    status: 'success',
    data: result
  });
});

// @desc    Get single course by ID (admin view)
// @route   GET /api/v1/admin/courses/:id
// @access  Private/Admin
exports.getCourseById = asyncHandler(async (req, res) => {
  const course = await courseService.getCourseById(req.params.id, true);

  res.status(200).json({
    status: 'success',
    data: { course }
  });
});

// @desc    Update course
// @route   PUT /api/v1/admin/courses/:id
// @access  Private/Admin
exports.updateCourse = asyncHandler(async (req, res) => {
  const course = await courseService.updateCourse(req.params.id, req.body, req.user._id);

  res.status(200).json({
    status: 'success',
    message: 'Course updated successfully',
    data: { course }
  });
});

// @desc    Publish course
// @route   PATCH /api/v1/admin/courses/:id/publish
// @access  Private/Admin
exports.publishCourse = asyncHandler(async (req, res) => {
  const course = await courseService.publishCourse(req.params.id, req.user._id);

  res.status(200).json({
    status: 'success',
    message: 'Course published successfully',
    data: { course }
  });
});

// @desc    Unpublish course
// @route   PATCH /api/v1/admin/courses/:id/unpublish
// @access  Private/Admin
exports.unpublishCourse = asyncHandler(async (req, res) => {
  const course = await courseService.unpublishCourse(req.params.id, req.user._id);

  res.status(200).json({
    status: 'success',
    message: 'Course unpublished successfully',
    data: { course }
  });
});

// @desc    Archive course
// @route   PATCH /api/v1/admin/courses/:id/archive
// @access  Private/Admin
exports.archiveCourse = asyncHandler(async (req, res) => {
  const course = await courseService.archiveCourse(req.params.id, req.user._id);

  res.status(200).json({
    status: 'success',
    message: 'Course archived successfully',
    data: { course }
  });
});

// @desc    Delete course (soft delete)
// @route   DELETE /api/v1/admin/courses/:id
// @access  Private/Admin
exports.deleteCourse = asyncHandler(async (req, res) => {
  await courseService.deleteCourse(req.params.id, req.user._id);

  res.status(200).json({
    status: 'success',
    message: 'Course deleted successfully'
  });
});

// @desc    Permanently delete course
// @route   DELETE /api/v1/admin/courses/:id/permanent
// @access  Private/Admin
exports.hardDeleteCourse = asyncHandler(async (req, res) => {
  await courseService.hardDeleteCourse(req.params.id);

  res.status(200).json({
    status: 'success',
    message: 'Course permanently deleted'
  });
});

// @desc    Add topics to course
// @route   POST /api/v1/admin/courses/:id/topics
// @access  Private/Admin
exports.addTopicsToCourse = asyncHandler(async (req, res) => {
  const { topicIds } = req.body;

  if (!Array.isArray(topicIds) || topicIds.length === 0) {
    return res.status(400).json({
      status: 'error',
      message: 'topicIds must be a non-empty array'
    });
  }

  const course = await courseService.addTopicsToCourse(req.params.id, topicIds, req.user._id);

  res.status(200).json({
    status: 'success',
    message: 'Topics added to course successfully',
    data: { course }
  });
});

// @desc    Remove topics from course
// @route   DELETE /api/v1/admin/courses/:id/topics
// @access  Private/Admin
exports.removeTopicsFromCourse = asyncHandler(async (req, res) => {
  const { topicIds } = req.body;

  if (!Array.isArray(topicIds) || topicIds.length === 0) {
    return res.status(400).json({
      status: 'error',
      message: 'topicIds must be a non-empty array'
    });
  }

  const course = await courseService.removeTopicsFromCourse(req.params.id, topicIds, req.user._id);

  res.status(200).json({
    status: 'success',
    message: 'Topics removed from course successfully',
    data: { course }
  });
});

// @desc    Update course order
// @route   PATCH /api/v1/admin/courses/:id/order
// @access  Private/Admin
exports.updateCourseOrder = asyncHandler(async (req, res) => {
  const { order } = req.body;

  if (typeof order !== 'number') {
    return res.status(400).json({
      status: 'error',
      message: 'order must be a number'
    });
  }

  const course = await courseService.updateCourseOrder(req.params.id, order, req.user._id);

  res.status(200).json({
    status: 'success',
    message: 'Course order updated successfully',
    data: { course }
  });
});

// @desc    Get course statistics
// @route   GET /api/v1/admin/courses/stats
// @access  Private/Admin
exports.getCourseStats = asyncHandler(async (req, res) => {
  const stats = await courseService.getCourseStats();

  res.status(200).json({
    status: 'success',
    data: { stats }
  });
});

// ==================== PUBLIC/STUDENT ENDPOINTS ====================

// @desc    Get published courses (student view)
// @route   GET /api/v1/courses
// @access  Public
exports.getPublishedCourses = asyncHandler(async (req, res) => {
  const {
    page,
    limit,
    category,
    difficulty,
    search,
    sortBy,
    sortOrder
  } = req.query;

  const result = await courseService.getPublishedCourses({
    page: parseInt(page) || 1,
    limit: parseInt(limit) || 20,
    category,
    difficulty,
    search,
    sortBy,
    sortOrder
  });

  res.status(200).json({
    status: 'success',
    data: result
  });
});

// @desc    Get single published course by ID (student view)
// @route   GET /api/v1/courses/:id
// @access  Public
exports.getPublishedCourseById = asyncHandler(async (req, res) => {
  const course = await courseService.getCourseById(req.params.id, false);

  res.status(200).json({
    status: 'success',
    data: { course }
  });
});
