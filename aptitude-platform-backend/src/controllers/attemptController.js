const Attempt = require('../models/Attempt');
const Question = require('../models/Question');
const Progress = require('../models/Progress');
const { asyncHandler } = require('../utils/helpers');

// Helper to capitalize first letter
const capitalize = (str) => str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();

// @desc    Submit an attempt
// @route   POST /api/v1/attempts
// @access  Private
exports.submitAttempt = asyncHandler(async (req, res) => {
  const { questionId, selectedOption } = req.body;
  const userId = req.user._id;

  // Validate required fields
  if (!questionId || !selectedOption) {
    return res.status(400).json({
      status: 'error',
      message: 'questionId and selectedOption are required'
    });
  }

  // Validate selectedOption
  if (!['A', 'B', 'C', 'D'].includes(selectedOption)) {
    return res.status(400).json({
      status: 'error',
      message: 'selectedOption must be A, B, C, or D'
    });
  }

  // Get question with topic
  const question = await Question.findById(questionId).populate('topicId');
  if (!question) {
    return res.status(404).json({
      status: 'error',
      message: 'Question not found'
    });
  }

  // Check if already attempted
  const existingAttempt = await Attempt.findOne({ userId, questionId });
  if (existingAttempt) {
    return res.status(400).json({
      status: 'error',
      message: 'You have already attempted this question',
      data: {
        isCorrect: existingAttempt.isCorrect,
        selectedOption: existingAttempt.selectedOption,
        correctOption: question.correctOption,
        explanation: question.explanation,
        computationSteps: question.computationSteps
      }
    });
  }

  // Evaluate answer
  const isCorrect = question.correctOption === selectedOption;

  // Create attempt
  const attempt = await Attempt.create({
    userId,
    topicId: question.topicId._id,
    questionId,
    level: question.difficulty,
    selectedOption,
    isCorrect,
    attemptedAt: new Date()
  });

  // Update Progress collection
  const difficultyLevel = capitalize(question.difficulty); // 'basic' -> 'Basic'
  let progress = await Progress.findOne({
    userId,
    topicId: question.topicId._id,
    difficultyLevel
  });

  if (!progress) {
    // Create new progress record
    progress = new Progress({
      userId,
      topicId: question.topicId._id,
      difficultyLevel,
      totalAttempts: 1,
      correctAttempts: isCorrect ? 1 : 0,
      lastAttemptedAt: new Date()
    });
  } else {
    // Update existing progress
    progress.totalAttempts += 1;
    if (isCorrect) progress.correctAttempts += 1;
    progress.lastAttemptedAt = new Date();
  }
  
  progress.calculateAccuracy();
  await progress.save();

  res.status(201).json({
    status: 'success',
    message: isCorrect ? 'Correct answer!' : 'Incorrect answer',
    data: {
      attemptId: attempt._id,
      isCorrect,
      selectedOption,
      correctOption: question.correctOption,
      explanation: question.explanation,
      computationSteps: question.computationSteps
    }
  });
});

// @desc    Get attempt summary for topic/level
// @route   GET /api/v1/attempts/summary?topicId=&level=
// @access  Private
exports.getAttemptSummary = asyncHandler(async (req, res) => {
  const { topicId, level } = req.query;
  const userId = req.user._id;

  // Build query
  const query = { userId };
  if (topicId) query.topicId = topicId;
  if (level) query.level = level.toLowerCase();

  // Get attempts
  const attempts = await Attempt.find(query);

  const totalAttempted = attempts.length;
  const correctAnswers = attempts.filter(a => a.isCorrect).length;
  const accuracy = totalAttempted > 0 
    ? Math.round((correctAnswers / totalAttempted) * 100) 
    : 0;

  res.status(200).json({
    status: 'success',
    data: {
      totalAttempted,
      correctAnswers,
      incorrectAnswers: totalAttempted - correctAnswers,
      accuracy,
      topicId: topicId || 'all',
      level: level || 'all'
    }
  });
});

// @desc    Get user attempts history
// @route   GET /api/v1/attempts
// @access  Private
exports.getUserAttempts = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, topicId, level } = req.query;
  const userId = req.user._id;

  const query = { userId };
  if (topicId) query.topicId = topicId;
  if (level) query.level = level.toLowerCase();

  const skip = (parseInt(page) - 1) * parseInt(limit);

  const attempts = await Attempt.find(query)
    .sort({ attemptedAt: -1 })
    .skip(skip)
    .limit(parseInt(limit))
    .populate('topicId', 'name')
    .populate('questionId', 'questionText');

  const total = await Attempt.countDocuments(query);

  res.status(200).json({
    status: 'success',
    data: {
      attempts,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    }
  });
});

// @desc    Get overall attempt statistics
// @route   GET /api/v1/attempts/statistics
// @access  Private
exports.getAttemptStatistics = asyncHandler(async (req, res) => {
  const userId = req.user._id;

  // Overall stats
  const overallStats = await Attempt.aggregate([
    { $match: { userId } },
    {
      $group: {
        _id: null,
        totalAttempts: { $sum: 1 },
        correctAttempts: { $sum: { $cond: ['$isCorrect', 1, 0] } }
      }
    }
  ]);

  // Stats by topic
  const topicStats = await Attempt.aggregate([
    { $match: { userId } },
    {
      $group: {
        _id: '$topicId',
        totalAttempts: { $sum: 1 },
        correctAttempts: { $sum: { $cond: ['$isCorrect', 1, 0] } }
      }
    },
    {
      $lookup: {
        from: 'topics',
        localField: '_id',
        foreignField: '_id',
        as: 'topic'
      }
    },
    { $unwind: '$topic' },
    {
      $project: {
        topicId: '$_id',
        topicName: '$topic.name',
        totalAttempts: 1,
        correctAttempts: 1,
        accuracy: {
          $round: [{ $multiply: [{ $divide: ['$correctAttempts', '$totalAttempts'] }, 100] }]
        }
      }
    }
  ]);

  // Stats by level
  const levelStats = await Attempt.aggregate([
    { $match: { userId } },
    {
      $group: {
        _id: '$level',
        totalAttempts: { $sum: 1 },
        correctAttempts: { $sum: { $cond: ['$isCorrect', 1, 0] } }
      }
    },
    {
      $project: {
        level: '$_id',
        totalAttempts: 1,
        correctAttempts: 1,
        accuracy: {
          $round: [{ $multiply: [{ $divide: ['$correctAttempts', '$totalAttempts'] }, 100] }]
        }
      }
    }
  ]);

  const overall = overallStats[0] || { totalAttempts: 0, correctAttempts: 0 };
  const accuracy = overall.totalAttempts > 0 
    ? Math.round((overall.correctAttempts / overall.totalAttempts) * 100) 
    : 0;

  res.status(200).json({
    status: 'success',
    data: {
      overall: {
        totalAttempts: overall.totalAttempts,
        correctAttempts: overall.correctAttempts,
        accuracy
      },
      byTopic: topicStats,
      byLevel: levelStats
    }
  });
});
