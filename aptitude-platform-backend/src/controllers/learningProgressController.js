const learningProgressService = require('../services/learningProgressService');
const { asyncHandler } = require('../utils/helpers');

/**
 * Learning Progress Controller
 * Handles all learning progress tracking HTTP requests
 */

// @desc    Get progress for a specific unit
// @route   GET /api/v1/learning-progress/units/:unitId
// @access  Private
exports.getUnitProgress = asyncHandler(async (req, res) => {
  const progress = await learningProgressService.getUnitProgress(
    req.user._id,
    req.params.unitId
  );

  res.status(200).json({
    status: 'success',
    data: { progress }
  });
});

// @desc    Get progress for a module (all units)
// @route   GET /api/v1/learning-progress/modules/:moduleId
// @access  Private
exports.getModuleProgress = asyncHandler(async (req, res) => {
  const progress = await learningProgressService.getModuleProgress(
    req.user._id,
    req.params.moduleId
  );

  res.status(200).json({
    status: 'success',
    data: { progress }
  });
});

// @desc    Get user's overall learning overview
// @route   GET /api/v1/learning-progress/overview
// @access  Private
exports.getLearningOverview = asyncHandler(async (req, res) => {
  const overview = await learningProgressService.getUserLearningOverview(req.user._id);

  res.status(200).json({
    status: 'success',
    data: { overview }
  });
});

// @desc    Start learning a unit
// @route   POST /api/v1/learning-progress/units/:unitId/start
// @access  Private
exports.startLearning = asyncHandler(async (req, res) => {
  const progress = await learningProgressService.startLearning(
    req.user._id,
    req.params.unitId
  );

  res.status(200).json({
    status: 'success',
    message: 'Learning started',
    data: { progress }
  });
});

// @desc    Update reading progress
// @route   PATCH /api/v1/learning-progress/units/:unitId/reading
// @access  Private
exports.updateReadingProgress = asyncHandler(async (req, res) => {
  const { readPosition } = req.body;

  if (typeof readPosition !== 'number' || readPosition < 0 || readPosition > 100) {
    return res.status(400).json({
      status: 'error',
      message: 'readPosition must be a number between 0 and 100'
    });
  }

  const progress = await learningProgressService.updateReadingProgress(
    req.user._id,
    req.params.unitId,
    readPosition
  );

  res.status(200).json({
    status: 'success',
    message: 'Reading progress updated',
    data: { progress }
  });
});

// @desc    Mark a section as completed
// @route   PATCH /api/v1/learning-progress/units/:unitId/sections/:section
// @access  Private
exports.markSectionCompleted = asyncHandler(async (req, res) => {
  const progress = await learningProgressService.markSectionCompleted(
    req.user._id,
    req.params.unitId,
    req.params.section
  );

  res.status(200).json({
    status: 'success',
    message: `Section '${req.params.section}' marked as completed`,
    data: { progress }
  });
});

// @desc    Mark unit as completed
// @route   POST /api/v1/learning-progress/units/:unitId/complete
// @access  Private
exports.markUnitCompleted = asyncHandler(async (req, res) => {
  const progress = await learningProgressService.markUnitCompleted(
    req.user._id,
    req.params.unitId
  );

  res.status(200).json({
    status: 'success',
    message: 'Unit marked as completed. MCQ unlocked!',
    data: { progress }
  });
});

// @desc    Update time spent on unit
// @route   PATCH /api/v1/learning-progress/units/:unitId/time
// @access  Private
exports.updateTimeSpent = asyncHandler(async (req, res) => {
  const { timeSpentSeconds } = req.body;

  if (typeof timeSpentSeconds !== 'number' || timeSpentSeconds < 0) {
    return res.status(400).json({
      status: 'error',
      message: 'timeSpentSeconds must be a positive number'
    });
  }

  const progress = await learningProgressService.updateTimeSpent(
    req.user._id,
    req.params.unitId,
    timeSpentSeconds
  );

  res.status(200).json({
    status: 'success',
    message: 'Time spent updated',
    data: { progress }
  });
});

// @desc    Toggle bookmark for a unit
// @route   POST /api/v1/learning-progress/units/:unitId/bookmark
// @access  Private
exports.toggleBookmark = asyncHandler(async (req, res) => {
  const progress = await learningProgressService.toggleBookmark(
    req.user._id,
    req.params.unitId
  );

  res.status(200).json({
    status: 'success',
    message: progress.bookmarked ? 'Unit bookmarked' : 'Bookmark removed',
    data: { progress }
  });
});

// @desc    Add a note to a unit
// @route   POST /api/v1/learning-progress/units/:unitId/notes
// @access  Private
exports.addNote = asyncHandler(async (req, res) => {
  const { content, position } = req.body;

  if (!content || typeof content !== 'string') {
    return res.status(400).json({
      status: 'error',
      message: 'Note content is required'
    });
  }

  const progress = await learningProgressService.addNote(
    req.user._id,
    req.params.unitId,
    content.trim(),
    position
  );

  res.status(201).json({
    status: 'success',
    message: 'Note added',
    data: { progress }
  });
});

// @desc    Delete a note
// @route   DELETE /api/v1/learning-progress/units/:unitId/notes/:noteIndex
// @access  Private
exports.deleteNote = asyncHandler(async (req, res) => {
  const progress = await learningProgressService.deleteNote(
    req.user._id,
    req.params.unitId,
    parseInt(req.params.noteIndex)
  );

  res.status(200).json({
    status: 'success',
    message: 'Note deleted',
    data: { progress }
  });
});

// @desc    Check MCQ eligibility for a unit
// @route   GET /api/v1/learning-progress/units/:unitId/mcq-eligibility
// @access  Private
exports.checkMCQEligibility = asyncHandler(async (req, res) => {
  const result = await learningProgressService.checkMCQEligibility(
    req.user._id,
    { unitId: req.params.unitId }
  );

  res.status(200).json({
    status: 'success',
    data: result
  });
});

// @desc    Check MCQ eligibility for a module
// @route   GET /api/v1/learning-progress/modules/:moduleId/mcq-eligibility
// @access  Private
exports.checkModuleMCQEligibility = asyncHandler(async (req, res) => {
  const result = await learningProgressService.checkMCQEligibility(
    req.user._id,
    { moduleId: req.params.moduleId }
  );

  res.status(200).json({
    status: 'success',
    data: result
  });
});

// @desc    Get all bookmarked units
// @route   GET /api/v1/learning-progress/bookmarks
// @access  Private
exports.getBookmarkedUnits = asyncHandler(async (req, res) => {
  const bookmarks = await learningProgressService.getBookmarkedUnits(req.user._id);

  res.status(200).json({
    status: 'success',
    results: bookmarks.length,
    data: { bookmarks }
  });
});

// @desc    Reset progress for a unit
// @route   DELETE /api/v1/learning-progress/units/:unitId
// @access  Private
exports.resetProgress = asyncHandler(async (req, res) => {
  await learningProgressService.resetProgress(req.user._id, req.params.unitId);

  res.status(200).json({
    status: 'success',
    message: 'Progress reset successfully'
  });
});

// @desc    Check MCQ eligibility for a topic (legacy)
// @route   GET /api/v1/learning-progress/topics/:topicId/mcq-eligibility
// @access  Private
exports.checkTopicMCQEligibility = asyncHandler(async (req, res) => {
  const result = await learningProgressService.checkTopicMCQEligibility(
    req.user._id,
    req.params.topicId
  );

  res.status(200).json({
    status: 'success',
    data: result
  });
});
