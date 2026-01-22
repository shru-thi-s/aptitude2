const LearningContent = require('../models/LearningContent');
const Topic = require('../models/Topic');
const { asyncHandler } = require('../utils/helpers');

// @desc    Get learning content by topic and level
// @route   GET /api/v1/learning-content/:topicId?level=basic
// @access  Private
exports.getLearningContent = asyncHandler(async (req, res) => {
  const { topicId } = req.params;
  const { level } = req.query;

  // Validate level
  const validLevels = ['basic', 'intermediate', 'advanced'];
  if (!level || !validLevels.includes(level.toLowerCase())) {
    return res.status(400).json({
      status: 'error',
      message: 'Please provide a valid level: basic, intermediate, or advanced'
    });
  }

  // Check if topic exists
  const topic = await Topic.findById(topicId);
  if (!topic) {
    return res.status(404).json({
      status: 'error',
      message: 'Topic not found'
    });
  }

  // Get learning content
  const content = await LearningContent.findOne({
    topicId,
    level: level.toLowerCase()
  }).populate('topicId', 'name description icon color');

  if (!content) {
    return res.status(404).json({
      status: 'error',
      message: `No learning content found for ${topic.name} at ${level} level`
    });
  }

  res.status(200).json({
    status: 'success',
    data: {
      topic: {
        id: topic._id,
        name: topic.name,
        icon: topic.icon,
        color: topic.color
      },
      level: content.level,
      conceptExplanation: content.conceptExplanation,
      formulas: content.formulas,
      shortcuts: content.shortcuts,
      workedExample: content.workedExample
    }
  });
});
