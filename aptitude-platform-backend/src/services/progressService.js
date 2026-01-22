const Progress = require('../models/Progress');
const Topic = require('../models/Topic');

// Get user progress
exports.getUserProgress = async (userId, filters = {}) => {
  const query = { userId };
  if (filters.topicId) query.topicId = filters.topicId;
  if (filters.difficultyLevel) query.difficultyLevel = filters.difficultyLevel;

  const progress = await Progress.find(query)
    .sort({ lastAttemptedAt: -1 })
    .populate('topicId', 'name icon color');

  return progress;
};

// Get progress for specific topic
exports.getProgressByTopic = async (userId, topicId) => {
  const progress = await Progress.find({ userId, topicId })
    .populate('topicId', 'name icon color');

  return progress;
};

// Get overall progress summary
exports.getProgressSummary = async (userId) => {
  const allProgress = await Progress.find({ userId })
    .populate('topicId', 'name icon color');

  // Filter out progress records with invalid topicId
  const validProgress = allProgress.filter(p => p.topicId && p.topicId._id);

  const summary = {
    totalTopics: new Set(validProgress.map(p => p.topicId._id.toString())).size,
    completedTopics: new Set(
      validProgress.filter(p => p.isCompleted).map(p => p.topicId._id.toString())
    ).size,
    totalAttempts: validProgress.reduce((sum, p) => sum + p.totalAttempts, 0),
    correctAttempts: validProgress.reduce((sum, p) => sum + p.correctAttempts, 0),
    overallAccuracy: 0,
    strengthAreas: [],
    improvementAreas: []
  };

  if (summary.totalAttempts > 0) {
    summary.overallAccuracy = Math.round((summary.correctAttempts / summary.totalAttempts) * 100);
  }

  // Identify strength and improvement areas
  const topicPerformance = {};
  validProgress.forEach(p => {
    const topicId = p.topicId._id.toString();
    if (!topicPerformance[topicId]) {
      topicPerformance[topicId] = {
        topic: p.topicId,
        totalAttempts: 0,
        correctAttempts: 0
      };
    }
    topicPerformance[topicId].totalAttempts += p.totalAttempts;
    topicPerformance[topicId].correctAttempts += p.correctAttempts;
  });

  Object.values(topicPerformance).forEach(perf => {
    const accuracy = perf.totalAttempts > 0
      ? (perf.correctAttempts / perf.totalAttempts) * 100
      : 0;

    if (accuracy >= 75) {
      summary.strengthAreas.push({
        topic: perf.topic.name,
        accuracy: Math.round(accuracy)
      });
    } else if (perf.totalAttempts >= 5) {
      summary.improvementAreas.push({
        topic: perf.topic.name,
        accuracy: Math.round(accuracy)
      });
    }
  });

  return summary;
};

// Update progress manually (if needed)
exports.updateProgress = async (userId, topicId, difficultyLevel, updateData) => {
  let progress = await Progress.findOne({ userId, topicId, difficultyLevel });

  if (!progress) {
    progress = new Progress({
      userId,
      topicId,
      difficultyLevel,
      ...updateData
    });
  } else {
    Object.assign(progress, updateData);
  }

  progress.calculateAccuracy();
  await progress.save();

  return progress;
};

// Get domain-wise progress
exports.getDomainProgress = async (userId) => {
  const progress = await Progress.find({ userId })
    .populate('topicId', 'name icon color');

  const validProgress = progress.filter(p => p.topicId && p.topicId._id);
  const domainStats = {};

  validProgress.forEach(p => {
    const domain = 'Quantitative Aptitude'; // Default domain since Topic model doesn't have domain
    if (!domainStats[domain]) {
      domainStats[domain] = {
        domain,
        totalAttempts: 0,
        correctAttempts: 0,
        topics: 0,
        completedTopics: 0
      };
    }

    domainStats[domain].totalAttempts += p.totalAttempts;
    domainStats[domain].correctAttempts += p.correctAttempts;
    domainStats[domain].topics += 1;
    if (p.isCompleted) domainStats[domain].completedTopics += 1;
  });

  // Calculate accuracy for each domain
  Object.values(domainStats).forEach(stat => {
    stat.accuracy = stat.totalAttempts > 0
      ? Math.round((stat.correctAttempts / stat.totalAttempts) * 100)
      : 0;
  });

  return Object.values(domainStats);
};

// Get learning recommendations
exports.getRecommendations = async (userId) => {
  const progress = await Progress.find({ userId })
    .populate('topicId', 'name icon color');

  const validProgress = progress.filter(p => p.topicId && p.topicId._id);
  const recommendations = {
    continue: [],
    improve: [],
    master: []
  };

  validProgress.forEach(p => {
    const item = {
      topic: p.topicId.name,
      level: p.difficultyLevel,
      accuracy: p.accuracy,
      attempts: p.totalAttempts
    };

    if (p.accuracy >= 80 && !p.isCompleted) {
      recommendations.continue.push(item);
    } else if (p.accuracy < 60 && p.totalAttempts >= 5) {
      recommendations.improve.push(item);
    } else if (p.isCompleted && p.accuracy >= 90) {
      recommendations.master.push(item);
    }
  });

  return recommendations;
};
