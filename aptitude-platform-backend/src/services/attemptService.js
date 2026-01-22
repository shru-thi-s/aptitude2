const Attempt = require('../models/Attempt');
const Question = require('../models/Question');
const Progress = require('../models/Progress');

// Submit attempt
exports.submitAttempt = async (userId, attemptData) => {
  const { questionId, selectedOption, timeTaken } = attemptData;

  // Get question with answer
  const question = await Question.findById(questionId).populate('topicId');

  if (!question) {
    throw new Error('Question not found');
  }

  if (!question.isActive) {
    throw new Error('Question is not available');
  }

  // Evaluate answer
  const isCorrect = question.correctOptionIndex === selectedOption;
  const marksObtained = isCorrect ? question.marks : -question.negativeMarks;

  // Create attempt record
  const attempt = await Attempt.create({
    userId,
    questionId,
    selectedOption,
    isCorrect,
    timeTaken,
    marksObtained
  });

  // Update progress asynchronously (don't await to improve response time)
  updateProgressAsync(userId, question, isCorrect, timeTaken);

  // Prepare response
  const response = {
    attempt: {
      id: attempt._id,
      isCorrect,
      marksObtained,
      timeTaken
    },
    correctAnswer: {
      correctOptionIndex: question.correctOptionIndex,
      correctOption: question.options[question.correctOptionIndex],
      explanation: question.explanation,
      computationSteps: question.computationSteps
    },
    question: {
      id: question._id,
      questionText: question.questionText,
      options: question.options
    }
  };

  return response;
};

// Update progress (async helper)
const updateProgressAsync = async (userId, question, isCorrect, timeTaken) => {
  try {
    let progress = await Progress.findOne({
      userId,
      topicId: question.topicId._id,
      difficultyLevel: question.difficultyLevel
    });

    if (!progress) {
      progress = new Progress({
        userId,
        topicId: question.topicId._id,
        difficultyLevel: question.difficultyLevel,
        totalAttempts: 0,
        correctAttempts: 0
      });
    }

    // Update counts
    progress.totalAttempts += 1;
    if (isCorrect) progress.correctAttempts += 1;

    // Calculate accuracy
    progress.calculateAccuracy();

    // Update average time
    if (timeTaken) {
      const totalTime = progress.averageTimeTaken * (progress.totalAttempts - 1) + timeTaken;
      progress.averageTimeTaken = Math.round(totalTime / progress.totalAttempts);
    }

    // Update last attempted
    progress.lastAttemptedAt = new Date();

    // Mark as completed if accuracy > 80% and attempts > 10
    if (progress.accuracy >= 80 && progress.totalAttempts >= 10) {
      progress.isCompleted = true;
    }

    await progress.save();
  } catch (error) {
    console.error('Error updating progress:', error);
  }
};

// Get user attempts
exports.getUserAttempts = async (userId, filters = {}, pagination = {}) => {
  const { skip = 0, limit = 20 } = pagination;
  
  const query = { userId };
  if (filters.questionId) query.questionId = filters.questionId;

  const attempts = await Attempt.find(query)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .populate('questionId', 'questionText topicId difficultyLevel')
    .populate({
      path: 'questionId',
      populate: {
        path: 'topicId',
        select: 'title domain'
      }
    });

  const total = await Attempt.countDocuments(query);

  return { attempts, total };
};

// Get attempt statistics
exports.getAttemptStatistics = async (userId) => {
  const stats = await Attempt.aggregate([
    { $match: { userId: userId } },
    {
      $group: {
        _id: null,
        totalAttempts: { $sum: 1 },
        correctAttempts: { $sum: { $cond: ['$isCorrect', 1, 0] } },
        totalMarks: { $sum: '$marksObtained' },
        averageTime: { $avg: '$timeTaken' }
      }
    }
  ]);

  if (stats.length === 0) {
    return {
      totalAttempts: 0,
      correctAttempts: 0,
      accuracy: 0,
      totalMarks: 0,
      averageTime: 0
    };
  }

  const result = stats[0];
  return {
    totalAttempts: result.totalAttempts,
    correctAttempts: result.correctAttempts,
    accuracy: Math.round((result.correctAttempts / result.totalAttempts) * 100),
    totalMarks: result.totalMarks,
    averageTime: Math.round(result.averageTime || 0)
  };
};
