
const adminMCQService = require('../services/adminMCQService');
const Topic = require('../models/Topic');
const { asyncHandler } = require('../utils/helpers');

// @desc    Create a new question (Admin)
// @route   POST /api/v1/admin/mcqs
// @access  Private (Admin)

exports.createQuestion = asyncHandler(async (req, res) => {
  const question = await adminMCQService.createQuestion(req.body);
  res.status(201).json({
    status: 'success',
    message: 'Question created successfully',
    data: question
  });
});

// @desc    Update a question (Admin)
// @route   PUT /api/v1/admin/mcqs/:id
// @access  Private (Admin)

exports.updateQuestion = asyncHandler(async (req, res) => {
  const question = await adminMCQService.updateQuestion(req.params.id, req.body);
  res.status(200).json({
    status: 'success',
    message: 'Question updated successfully',
    data: question
  });
});

// @desc    Get topics list for admin question creation/editing
// @route   GET /api/v1/admin/mcqs/topics/list
// @access  Private (Admin)
exports.getTopicsList = asyncHandler(async (req, res) => {
  const topics = await Topic.find({}, 'title domain difficultyLevel');
  res.status(200).json({
    status: 'success',
    data: topics
  });
});


// @desc    Get all questions (Admin)
// @route   GET /api/v1/admin/mcqs
// @access  Private (Admin)
exports.getAllQuestions = asyncHandler(async (req, res) => {
  // Add pagination, filtering by topic, etc. as needed
  const { page = 1, limit = 20, topicId } = req.query;
  const filter = {};
  if (topicId) filter.topicId = topicId;
  const skip = (parseInt(page) - 1) * parseInt(limit);
  const total = await require('../models/Question').countDocuments(filter);
  const questions = await require('../models/Question')
    .find(filter)
    .skip(skip)
    .limit(parseInt(limit))
    .sort({ createdAt: -1 });
  res.status(200).json({
    status: 'success',
    data: questions,
    pagination: {
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(total / limit)
    }
  });
});

// @desc    Get a single question by ID (Admin)
// @route   GET /api/v1/admin/mcqs/:id
// @access  Private (Admin)
exports.getQuestionById = asyncHandler(async (req, res) => {
  const question = await require('../models/Question').findById(req.params.id);
  if (!question) {
    return res.status(404).json({ status: 'error', message: 'Question not found' });
  }
  res.status(200).json({ status: 'success', data: question });
});

// @desc    Delete a question (Admin)
// @route   DELETE /api/v1/admin/mcqs/:id
// @access  Private (Admin)
exports.deleteQuestion = asyncHandler(async (req, res) => {
  const question = await require('../models/Question').findByIdAndDelete(req.params.id);
  if (!question) {
    return res.status(404).json({ status: 'error', message: 'Question not found' });
  }
  res.status(200).json({ status: 'success', message: 'Question deleted successfully' });
});

// @desc    Bulk create questions (Admin)
// @route   POST /api/v1/admin/mcqs/bulk
// @access  Private (Admin)
exports.bulkCreateQuestions = asyncHandler(async (req, res) => {
  const questions = await require('../models/Question').insertMany(req.body.questions || []);
  res.status(201).json({ status: 'success', message: 'Questions created', data: questions });
});

// @desc    Bulk update questions (Admin)
// @route   PUT /api/v1/admin/mcqs/bulk
// @access  Private (Admin)
exports.bulkUpdateQuestions = asyncHandler(async (req, res) => {
  const updates = req.body.questions || [];
  const results = [];
  for (const update of updates) {
    const question = await require('../models/Question').findByIdAndUpdate(update._id, update, { new: true });
    if (question) results.push(question);
  }
  res.status(200).json({ status: 'success', message: 'Questions updated', data: results });
});

// @desc    Bulk delete questions (Admin)
// @route   DELETE /api/v1/admin/mcqs/bulk
// @access  Private (Admin)
exports.bulkDeleteQuestions = asyncHandler(async (req, res) => {
  const ids = req.body.ids || [];
  const result = await require('../models/Question').deleteMany({ _id: { $in: ids } });
  res.status(200).json({ status: 'success', message: 'Questions deleted', deletedCount: result.deletedCount });
});

// @desc    Get question statistics (Admin)
// @route   GET /api/v1/admin/mcqs/:id/stats
// @access  Private (Admin)
exports.getQuestionStats = asyncHandler(async (req, res) => {
  const question = await require('../models/Question').findById(req.params.id);
  if (!question) {
    return res.status(404).json({ status: 'error', message: 'Question not found' });
  }
  res.status(200).json({
    status: 'success',
    data: {
      timesAttempted: question.timesAttempted,
      timesCorrect: question.timesCorrect,
      averageTimeSpent: question.averageTimeSpent,
      successRate: question.successRate
    }
  });
});

// @desc    Get questions overview stats (Admin)
// @route   GET /api/v1/admin/mcqs/stats/overview
// @access  Private (Admin)
exports.getQuestionsOverview = asyncHandler(async (req, res) => {
  const total = await require('../models/Question').countDocuments();
  const published = await require('../models/Question').countDocuments({ status: 'published' });
  const draft = await require('../models/Question').countDocuments({ status: 'draft' });
  const archived = await require('../models/Question').countDocuments({ status: 'archived' });
  res.status(200).json({
    status: 'success',
    data: {
      total,
      published,
      draft,
      archived
    }
  });
});
