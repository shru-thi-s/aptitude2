const LearningProgress = require('../models/LearningProgress');
const LearningUnit = require('../models/LearningUnit');
const Module = require('../models/Module');

/**
 * Learning Progress Service
 * Handles tracking and validation of learning completion
 */

// Get or create progress for a learning unit
exports.getOrCreateProgress = async (userId, options) => {
  return LearningProgress.getOrCreate(userId, options);
};

// Get user's progress for a specific unit
exports.getUnitProgress = async (userId, unitId) => {
  const progress = await LearningProgress.findOne({ userId, unitId })
    .populate('unitId', 'title estimatedTime order');
  
  if (!progress) {
    // Return default progress state
    const unit = await LearningUnit.findById(unitId).select('title estimatedTime order');
    return {
      unitId,
      unit,
      status: 'not_started',
      completionPercentage: 0,
      sectionsCompleted: {
        theory: false,
        formulas: false,
        shortcuts: false,
        examples: false
      },
      mcqUnlocked: false,
      totalTimeSpent: 0
    };
  }
  
  return progress;
};

// Get user's progress for a module (all units)
exports.getModuleProgress = async (userId, moduleId) => {
  return LearningProgress.getModuleProgress(userId, moduleId);
};

// Get user's overall learning progress
exports.getUserLearningOverview = async (userId) => {
  // Get all progress records for user
  const allProgress = await LearningProgress.find({ userId })
    .populate('unitId', 'title moduleId')
    .populate('moduleId', 'title courseId')
    .sort({ lastAccessedAt: -1 });
  
  // Calculate statistics
  const stats = {
    totalUnitsStarted: 0,
    totalUnitsCompleted: 0,
    totalTimeSpent: 0,
    averageCompletion: 0,
    recentActivity: [],
    inProgressUnits: [],
    completedUnits: []
  };
  
  let totalCompletion = 0;
  
  allProgress.forEach(p => {
    if (p.status !== 'not_started') stats.totalUnitsStarted++;
    if (p.status === 'completed') {
      stats.totalUnitsCompleted++;
      stats.completedUnits.push(p);
    }
    if (p.status === 'in_progress') {
      stats.inProgressUnits.push(p);
    }
    stats.totalTimeSpent += p.totalTimeSpent;
    totalCompletion += p.completionPercentage;
  });
  
  stats.averageCompletion = allProgress.length > 0 
    ? Math.round(totalCompletion / allProgress.length) 
    : 0;
  
  // Get recent activity (last 5)
  stats.recentActivity = allProgress.slice(0, 5);
  
  return stats;
};

// Start learning a unit (marks as in_progress)
exports.startLearning = async (userId, unitId) => {
  // Verify unit exists
  const unit = await LearningUnit.findById(unitId);
  if (!unit) {
    const error = new Error('Learning unit not found');
    error.statusCode = 404;
    throw error;
  }
  
  let progress = await LearningProgress.findOne({ userId, unitId });
  
  if (!progress) {
    progress = await LearningProgress.create({
      userId,
      unitId,
      moduleId: unit.moduleId,
      status: 'in_progress',
      lastAccessedAt: new Date()
    });
  } else {
    progress.lastAccessedAt = new Date();
    if (progress.status === 'not_started') {
      progress.status = 'in_progress';
    }
    await progress.save();
  }
  
  return progress;
};

// Update reading progress
exports.updateReadingProgress = async (userId, unitId, readPosition) => {
  let progress = await LearningProgress.findOne({ userId, unitId });
  
  if (!progress) {
    const unit = await LearningUnit.findById(unitId);
    if (!unit) {
      const error = new Error('Learning unit not found');
      error.statusCode = 404;
      throw error;
    }
    
    progress = await LearningProgress.create({
      userId,
      unitId,
      moduleId: unit.moduleId,
      lastReadPosition: readPosition,
      status: 'in_progress'
    });
  } else {
    // Only update if new position is greater
    if (readPosition > progress.lastReadPosition) {
      progress.lastReadPosition = readPosition;
    }
    progress.lastAccessedAt = new Date();
    await progress.save();
  }
  
  return progress;
};

// Mark a section as completed
exports.markSectionCompleted = async (userId, unitId, section) => {
  const validSections = ['theory', 'formulas', 'shortcuts', 'examples'];
  if (!validSections.includes(section)) {
    const error = new Error(`Invalid section. Must be one of: ${validSections.join(', ')}`);
    error.statusCode = 400;
    throw error;
  }
  
  let progress = await LearningProgress.findOne({ userId, unitId });
  
  if (!progress) {
    const unit = await LearningUnit.findById(unitId);
    if (!unit) {
      const error = new Error('Learning unit not found');
      error.statusCode = 404;
      throw error;
    }
    
    progress = await LearningProgress.create({
      userId,
      unitId,
      moduleId: unit.moduleId,
      status: 'in_progress',
      sectionsCompleted: { [section]: true }
    });
  } else {
    progress.sectionsCompleted[section] = true;
    progress.lastAccessedAt = new Date();
    await progress.save();
  }
  
  return progress;
};

// Mark unit as completed (manual override)
exports.markUnitCompleted = async (userId, unitId) => {
  let progress = await LearningProgress.findOne({ userId, unitId });
  
  if (!progress) {
    const unit = await LearningUnit.findById(unitId);
    if (!unit) {
      const error = new Error('Learning unit not found');
      error.statusCode = 404;
      throw error;
    }
    
    progress = await LearningProgress.create({
      userId,
      unitId,
      moduleId: unit.moduleId
    });
  }
  
  // Mark all sections as completed
  progress.sectionsCompleted = {
    theory: true,
    formulas: true,
    shortcuts: true,
    examples: true
  };
  progress.lastReadPosition = 100;
  progress.status = 'completed';
  progress.completedAt = new Date();
  progress.mcqUnlocked = true;
  progress.mcqUnlockedAt = new Date();
  progress.completionPercentage = 100;
  progress.lastAccessedAt = new Date();
  
  await progress.save();
  
  return progress;
};

// Update time spent
exports.updateTimeSpent = async (userId, unitId, timeSpentSeconds) => {
  const progress = await LearningProgress.findOne({ userId, unitId });
  
  if (!progress) {
    const error = new Error('Progress not found. Start learning first.');
    error.statusCode = 404;
    throw error;
  }
  
  progress.totalTimeSpent += timeSpentSeconds;
  progress.lastAccessedAt = new Date();
  await progress.save();
  
  return progress;
};

// Toggle bookmark
exports.toggleBookmark = async (userId, unitId) => {
  let progress = await LearningProgress.findOne({ userId, unitId });
  
  if (!progress) {
    const unit = await LearningUnit.findById(unitId);
    if (!unit) {
      const error = new Error('Learning unit not found');
      error.statusCode = 404;
      throw error;
    }
    
    progress = await LearningProgress.create({
      userId,
      unitId,
      moduleId: unit.moduleId,
      bookmarked: true
    });
  } else {
    progress.bookmarked = !progress.bookmarked;
    await progress.save();
  }
  
  return progress;
};

// Add note
exports.addNote = async (userId, unitId, noteContent, position = null) => {
  let progress = await LearningProgress.findOne({ userId, unitId });
  
  if (!progress) {
    const unit = await LearningUnit.findById(unitId);
    if (!unit) {
      const error = new Error('Learning unit not found');
      error.statusCode = 404;
      throw error;
    }
    
    progress = await LearningProgress.create({
      userId,
      unitId,
      moduleId: unit.moduleId,
      notes: [{ content: noteContent, position }]
    });
  } else {
    progress.notes.push({ content: noteContent, position });
    await progress.save();
  }
  
  return progress;
};

// Delete note
exports.deleteNote = async (userId, unitId, noteIndex) => {
  const progress = await LearningProgress.findOne({ userId, unitId });
  
  if (!progress) {
    const error = new Error('Progress not found');
    error.statusCode = 404;
    throw error;
  }
  
  if (noteIndex < 0 || noteIndex >= progress.notes.length) {
    const error = new Error('Note not found');
    error.statusCode = 404;
    throw error;
  }
  
  progress.notes.splice(noteIndex, 1);
  await progress.save();
  
  return progress;
};

// Check MCQ eligibility
exports.checkMCQEligibility = async (userId, options) => {
  return LearningProgress.canAccessMCQ(userId, options);
};

// Unlock MCQ manually (admin or after meeting criteria)
exports.unlockMCQ = async (userId, unitId) => {
  let progress = await LearningProgress.findOne({ userId, unitId });
  
  if (!progress) {
    const unit = await LearningUnit.findById(unitId);
    if (!unit) {
      const error = new Error('Learning unit not found');
      error.statusCode = 404;
      throw error;
    }
    
    progress = await LearningProgress.create({
      userId,
      unitId,
      moduleId: unit.moduleId,
      mcqUnlocked: true,
      mcqUnlockedAt: new Date()
    });
  } else {
    progress.mcqUnlocked = true;
    progress.mcqUnlockedAt = new Date();
    await progress.save();
  }
  
  return progress;
};

// Get all bookmarked units for a user
exports.getBookmarkedUnits = async (userId) => {
  const bookmarked = await LearningProgress.find({ userId, bookmarked: true })
    .populate('unitId', 'title slug estimatedTime difficulty')
    .populate('moduleId', 'title')
    .sort({ lastAccessedAt: -1 });
  
  return bookmarked;
};

// Reset progress for a unit
exports.resetProgress = async (userId, unitId) => {
  const result = await LearningProgress.findOneAndDelete({ userId, unitId });
  
  if (!result) {
    const error = new Error('Progress not found');
    error.statusCode = 404;
    throw error;
  }
  
  return { message: 'Progress reset successfully' };
};

// Legacy: Check MCQ eligibility for topic-based system
exports.checkTopicMCQEligibility = async (userId, topicId) => {
  // For backward compatibility with topic-based questions
  // Check if there's any learning progress for units related to this topic
  const progress = await LearningProgress.findOne({ userId, topicId });
  
  if (progress && (progress.mcqUnlocked || progress.status === 'completed')) {
    return { allowed: true, reason: 'Learning completed for topic', progress };
  }
  
  // If no specific progress, check configuration
  // For now, allow access but with a warning
  return {
    allowed: true,
    reason: 'Topic-based access (legacy mode)',
    progress: null,
    warning: 'Consider completing learning content first for better understanding'
  };
};
