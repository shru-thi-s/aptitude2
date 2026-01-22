const questionService = require('../services/questionService');
const { asyncHandler, getPagination, paginationResponse } = require('../utils/helpers');
const mongoose = require('mongoose');

// @desc    Get all questions
// @route   GET /api/v1/questions
// @access  Private (Admin/Instructor)
exports.getAllQuestions = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, topicId, difficultyLevel } = req.query;
  
  const filters = {};
  if (topicId) filters.topicId = topicId;
  if (difficultyLevel) filters.difficultyLevel = difficultyLevel;

  const pagination = getPagination(page, limit);
  const { questions, total } = await questionService.getAllQuestions(filters, pagination);

  res.status(200).json({
    status: 'success',
    data: paginationResponse(questions, page, limit, total)
  });
});

// @desc    Get questions by topic and difficulty
// @route   GET /api/v1/questions/topic/:topicId/level/:level
// @access  Private (requires learning completion)
exports.getQuestionsByTopicAndLevel = asyncHandler(async (req, res) => {
  const { topicId, level } = req.params;
  const { limit = 10 } = req.query;

  const questions = await questionService.getQuestionsByTopicAndLevel(
    topicId,
    level,
    parseInt(limit)
  );

  const response = {
    status: 'success',
    data: { questions, count: questions.length }
  };

  // Include learning progress info if available
  if (req.learningProgress) {
    response.data.learningProgress = {
      completionPercentage: req.learningProgress.completionPercentage,
      status: req.learningProgress.status
    };
  }

  res.status(200).json(response);
});

// @desc    Get random questions for practice
// @route   GET /api/v1/questions/random
// @access  Private (with learning suggestion)
exports.getRandomQuestions = asyncHandler(async (req, res) => {
  const { topicId, difficultyLevel, count = 5 } = req.query;

  if (!topicId || !difficultyLevel) {
    return res.status(400).json({
      status: 'error',
      message: 'Please provide topicId and difficultyLevel'
    });
  }

  const questions = await questionService.getRandomQuestions(
    mongoose.Types.ObjectId(topicId),
    difficultyLevel,
    parseInt(count)
  );

  const response = {
    status: 'success',
    data: { questions, count: questions.length }
  };

  // Add learning warning if present (soft enforcement)
  if (req.learningWarning) {
    response.warning = req.learningWarning;
  }

  res.status(200).json(response);
});

// @desc    Get question by ID
// @route   GET /api/v1/questions/:id
// @access  Private
exports.getQuestionById = asyncHandler(async (req, res) => {
  const includeAnswer = ['admin', 'instructor'].includes(req.user.role);
  const question = await questionService.getQuestionById(req.params.id, includeAnswer);

  res.status(200).json({
    status: 'success',
    data: { question }
  });
});

// @desc    Create question
// @route   POST /api/v1/questions
// @access  Private (Admin/Instructor)
exports.createQuestion = asyncHandler(async (req, res) => {
  const question = await questionService.createQuestion(req.body, req.user._id);

  res.status(201).json({
    status: 'success',
    message: 'Question created successfully',
    data: { question }
  });
});

// @desc    Update question
// @route   PUT /api/v1/questions/:id
// @access  Private (Admin/Instructor)
exports.updateQuestion = asyncHandler(async (req, res) => {
  const question = await questionService.updateQuestion(req.params.id, req.body);

  res.status(200).json({
    status: 'success',
    message: 'Question updated successfully',
    data: { question }
  });
});

// @desc    Delete question
// @route   DELETE /api/v1/questions/:id
// @access  Private (Admin)
exports.deleteQuestion = asyncHandler(async (req, res) => {
  await questionService.deleteQuestion(req.params.id);

  res.status(200).json({
    status: 'success',
    message: 'Question deleted successfully'
  });
});

// @desc    Get questions by module
// @route   GET /api/v1/questions/module/:moduleId
// @access  Private (requires learning completion)
exports.getQuestionsByModule = asyncHandler(async (req, res) => {
  const { moduleId } = req.params;
  const { difficulty, count = 10 } = req.query;

  const questions = await questionService.getQuestionsByModule(
    moduleId,
    difficulty,
    parseInt(count)
  );

  const response = {
    status: 'success',
    data: { questions, count: questions.length }
  };

  // Include learning progress info if available
  if (req.learningProgress) {
    response.data.learningProgress = {
      completionPercentage: req.learningProgress.completionPercentage,
      status: req.learningProgress.status
    };
  }

  res.status(200).json(response);
});

// @desc    Get questions by unit
// @route   GET /api/v1/questions/unit/:unitId
// @access  Private (requires learning completion)
exports.getQuestionsByUnit = asyncHandler(async (req, res) => {
  const { unitId } = req.params;
  const { difficulty, count = 10 } = req.query;

  const questions = await questionService.getQuestionsByUnit(
    unitId,
    difficulty,
    parseInt(count)
  );

  const response = {
    status: 'success',
    data: { questions, count: questions.length }
  };

  // Include learning progress info if available
  if (req.learningProgress) {
    response.data.learningProgress = {
      completionPercentage: req.learningProgress.completionPercentage,
      status: req.learningProgress.status
    };
  }

  res.status(200).json(response);
});
