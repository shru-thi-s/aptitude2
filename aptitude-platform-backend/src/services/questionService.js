const Question = require('../models/Question');
const Topic = require('../models/Topic');

// Get all questions with filters
exports.getAllQuestions = async (filters = {}, pagination = {}) => {
  const { skip = 0, limit = 10 } = pagination;
  
  const query = { isActive: true };
  if (filters.topicId) query.topicId = filters.topicId;
  if (filters.difficultyLevel) query.difficultyLevel = filters.difficultyLevel;

  const questions = await Question.find(query)
    .select('-correctOptionIndex -explanation -computationSteps') // Hide answers for listing
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .populate('topicId', 'title domain difficultyLevel');

  const total = await Question.countDocuments(query);

  return { questions, total };
};

// Get questions by topic and difficulty
exports.getQuestionsByTopicAndLevel = async (topicId, difficultyLevel, limit = 10) => {
  // Verify topic exists
  const topic = await Topic.findById(topicId);
  if (!topic) {
    throw new Error('Topic not found');
  }

  const questions = await Question.find({
    topicId,
    difficultyLevel,
    isActive: true
  })
    .select('-correctOptionIndex -explanation -computationSteps')
    .limit(limit)
    .populate('topicId', 'title domain');

  return questions;
};

// Get question by ID (with answer - for admin/instructor)
exports.getQuestionById = async (questionId, includeAnswer = false) => {
  let query = Question.findById(questionId).populate('topicId', 'title domain difficultyLevel');

  if (!includeAnswer) {
    query = query.select('-correctOptionIndex -explanation -computationSteps');
  }

  const question = await query;

  if (!question) {
    throw new Error('Question not found');
  }

  return question;
};

// Get question for attempt (without answer)
exports.getQuestionForAttempt = async (questionId) => {
  const question = await Question.findById(questionId)
    .select('-correctOptionIndex -explanation -computationSteps')
    .populate('topicId', 'title domain difficultyLevel');

  if (!question) {
    throw new Error('Question not found');
  }

  if (!question.isActive) {
    throw new Error('Question is not available');
  }

  return question;
};

// Create question
exports.createQuestion = async (questionData, userId) => {
  // Verify topic exists
  const topic = await Topic.findById(questionData.topicId);
  if (!topic) {
    throw new Error('Topic not found');
  }

  const question = await Question.create({
    ...questionData,
    createdBy: userId
  });

  return question;
};

// Update question
exports.updateQuestion = async (questionId, updateData) => {
  // If topicId is being updated, verify it exists
  if (updateData.topicId) {
    const topic = await Topic.findById(updateData.topicId);
    if (!topic) {
      throw new Error('Topic not found');
    }
  }

  const question = await Question.findByIdAndUpdate(
    questionId,
    updateData,
    { new: true, runValidators: true }
  );

  if (!question) {
    throw new Error('Question not found');
  }

  return question;
};

// Delete question (soft delete)
exports.deleteQuestion = async (questionId) => {
  const question = await Question.findByIdAndUpdate(
    questionId,
    { isActive: false },
    { new: true }
  );

  if (!question) {
    throw new Error('Question not found');
  }

  return question;
};

// Get random questions for practice (legacy - topic-based)
exports.getRandomQuestions = async (topicId, difficultyLevel, count = 5) => {
  const questions = await Question.aggregate([
    {
      $match: {
        topicId: topicId,
        difficultyLevel,
        isActive: true
      }
    },
    { $sample: { size: count } },
    {
      $project: {
        correctOptionIndex: 0,
        explanation: 0,
        computationSteps: 0
      }
    }
  ]);

  return questions;
};

// Get questions by module (new - module-based)
exports.getQuestionsByModule = async (moduleId, difficulty, count = 10) => {
  const mongoose = require('mongoose');
  
  const query = {
    moduleId: new mongoose.Types.ObjectId(moduleId),
    status: 'published',
    isActive: true
  };

  if (difficulty) {
    query.difficulty = difficulty;
  }

  const questions = await Question.aggregate([
    { $match: query },
    { $sample: { size: count } },
    {
      $project: {
        correctOption: 0,
        explanation: 0,
        computationSteps: 0
      }
    }
  ]);

  return questions;
};

// Get questions by unit
exports.getQuestionsByUnit = async (unitId, difficulty, count = 10) => {
  const mongoose = require('mongoose');
  
  const query = {
    unitId: new mongoose.Types.ObjectId(unitId),
    status: 'published',
    isActive: true
  };

  if (difficulty) {
    query.difficulty = difficulty;
  }

  const questions = await Question.aggregate([
    { $match: query },
    { $sample: { size: count } },
    {
      $project: {
        correctOption: 0,
        explanation: 0,
        computationSteps: 0
      }
    }
  ]);

  return questions;
};

// Get questions by course
exports.getQuestionsByCourse = async (courseId, difficulty, count = 20) => {
  const mongoose = require('mongoose');
  
  const query = {
    courseId: new mongoose.Types.ObjectId(courseId),
    status: 'published',
    isActive: true
  };

  if (difficulty) {
    query.difficulty = difficulty;
  }

  const questions = await Question.aggregate([
    { $match: query },
    { $sample: { size: count } },
    {
      $project: {
        correctOption: 0,
        explanation: 0,
        computationSteps: 0
      }
    }
  ]);

  return questions;
};

// Get question with answer for checking (internal use)
exports.getQuestionWithAnswer = async (questionId) => {
  const question = await Question.findById(questionId);
  
  if (!question) {
    throw new Error('Question not found');
  }

  return question;
};

// Record attempt statistics
exports.recordAttemptStats = async (questionId, isCorrect, timeSpent) => {
  const updateData = {
    $inc: {
      timesAttempted: 1,
      timesCorrect: isCorrect ? 1 : 0
    }
  };

  // Update average time spent (simple moving average approximation)
  const question = await Question.findById(questionId);
  if (question && question.timesAttempted > 0) {
    const newAvgTime = (question.averageTimeSpent * question.timesAttempted + timeSpent) / 
                       (question.timesAttempted + 1);
    updateData.$set = { averageTimeSpent: Math.round(newAvgTime) };
  } else {
    updateData.$set = { averageTimeSpent: timeSpent };
  }

  await Question.findByIdAndUpdate(questionId, updateData);
};
