const progressService = require('../services/progressService');
const { asyncHandler } = require('../utils/helpers');

// @desc    Get user progress
// @route   GET /api/v1/progress
// @access  Private
exports.getUserProgress = asyncHandler(async (req, res) => {
  const { topicId, difficultyLevel } = req.query;
  
  const filters = {};
  if (topicId) filters.topicId = topicId;
  if (difficultyLevel) filters.difficultyLevel = difficultyLevel;

  const progress = await progressService.getUserProgress(req.user._id, filters);

  res.status(200).json({
    status: 'success',
    data: { progress }
  });
});

// @desc    Get progress summary
// @route   GET /api/v1/progress/summary
// @access  Private
exports.getProgressSummary = asyncHandler(async (req, res) => {
  const summary = await progressService.getProgressSummary(req.user._id);

  res.status(200).json({
    status: 'success',
    data: { summary }
  });
});

// @desc    Get progress by topic
// @route   GET /api/v1/progress/topic/:topicId
// @access  Private
exports.getProgressByTopic = asyncHandler(async (req, res) => {
  const progress = await progressService.getProgressByTopic(
    req.user._id,
    req.params.topicId
  );

  res.status(200).json({
    status: 'success',
    data: { progress }
  });
});

// @desc    Get domain-wise progress
// @route   GET /api/v1/progress/domains
// @access  Private
exports.getDomainProgress = asyncHandler(async (req, res) => {
  const domainStats = await progressService.getDomainProgress(req.user._id);

  res.status(200).json({
    status: 'success',
    data: { domains: domainStats }
  });
});

// @desc    Get learning recommendations
// @route   GET /api/v1/progress/recommendations
// @access  Private
exports.getRecommendations = asyncHandler(async (req, res) => {
  const recommendations = await progressService.getRecommendations(req.user._id);

  res.status(200).json({
    status: 'success',
    data: { recommendations }
  });
});

// @desc    Update progress
// @route   PUT /api/v1/progress
// @access  Private
exports.updateProgress = asyncHandler(async (req, res) => {
  const { topicId, difficultyLevel, ...updateData } = req.body;

  const progress = await progressService.updateProgress(
    req.user._id,
    topicId,
    difficultyLevel,
    updateData
  );

  res.status(200).json({
    status: 'success',
    message: 'Progress updated successfully',
    data: { progress }
  });
});
