const Topic = require('../models/Topic');
const Question = require('../models/Question');
const { asyncHandler } = require('../utils/helpers');

// @desc    Get all topics
// @route   GET /api/v1/topics
// @access  Public
exports.getAllTopics = asyncHandler(async (req, res) => {
  const topics = await Topic.find({ isActive: true }).sort('orderIndex');

  res.status(200).json({
    status: 'success',
    count: topics.length,
    data: topics
  });
});

// @desc    Get topic by ID
// @route   GET /api/v1/topics/:id
// @access  Public
exports.getTopicById = asyncHandler(async (req, res) => {
  const topic = await Topic.findById(req.params.id);

  if (!topic) {
    return res.status(404).json({
      status: 'error',
      message: 'Topic not found'
    });
  }

  res.status(200).json({
    status: 'success',
    data: topic
  });
});

// @desc    Get questions by topic and level
// @route   GET /api/v1/topics/:id/questions?level=basic
// @access  Public
exports.getQuestionsByTopicAndLevel = asyncHandler(async (req, res) => {
  const { id } = req.params;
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
  const topic = await Topic.findById(id);
  if (!topic) {
    return res.status(404).json({
      status: 'error',
      message: 'Topic not found'
    });
  }

  // Get questions
  const questions = await Question.find({
    topicId: id,
    difficulty: level.toLowerCase(),
    isActive: true
  });

  res.status(200).json({
    status: 'success',
    count: questions.length,
    topic: topic.name,
    level: level.toLowerCase(),
    data: questions
  });
});
