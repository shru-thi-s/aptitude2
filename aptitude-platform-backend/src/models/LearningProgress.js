const mongoose = require('mongoose');

/**
 * Learning Progress Schema
 * Tracks user progress through learning units and modules
 */
const learningProgressSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required'],
    index: true
  },
  // Can track progress at different levels
  moduleId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Module',
    index: true
  },
  unitId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'LearningUnit',
    index: true
  },
  // Also support legacy topic-based tracking
  topicId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Topic',
    index: true
  },
  // Progress tracking
  status: {
    type: String,
    enum: ['not_started', 'in_progress', 'completed'],
    default: 'not_started'
  },
  completionPercentage: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  // Time tracking
  totalTimeSpent: {
    type: Number, // Time in seconds
    default: 0
  },
  lastAccessedAt: {
    type: Date,
    default: Date.now
  },
  completedAt: {
    type: Date,
    default: null
  },
  // Section completion tracking
  sectionsCompleted: {
    theory: { type: Boolean, default: false },
    formulas: { type: Boolean, default: false },
    shortcuts: { type: Boolean, default: false },
    examples: { type: Boolean, default: false }
  },
  // Reading progress for long content
  lastReadPosition: {
    type: Number, // Percentage of content read
    default: 0
  },
  // Notes and bookmarks
  notes: [{
    content: { type: String, trim: true },
    position: { type: Number }, // Position in content
    createdAt: { type: Date, default: Date.now }
  }],
  bookmarked: {
    type: Boolean,
    default: false
  },
  // Quiz eligibility
  mcqUnlocked: {
    type: Boolean,
    default: false
  },
  mcqUnlockedAt: {
    type: Date,
    default: null
  },
  // Version tracking - which version of content was completed
  completedOnVersion: {
    type: Number,
    default: null
  },
  startedOnVersion: {
    type: Number,
    default: null
  },
  // Flag if newer version is available
  newerVersionAvailable: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Compound indexes for efficient queries
learningProgressSchema.index({ userId: 1, moduleId: 1 }, { sparse: true });
learningProgressSchema.index({ userId: 1, unitId: 1 }, { sparse: true });
learningProgressSchema.index({ userId: 1, topicId: 1 }, { sparse: true });
learningProgressSchema.index({ userId: 1, status: 1 });
learningProgressSchema.index({ userId: 1, moduleId: 1, unitId: 1 }, { unique: true, sparse: true });

// Virtual to check if MCQ is accessible
learningProgressSchema.virtual('canAccessMCQ').get(function() {
  return this.mcqUnlocked || this.status === 'completed' || this.completionPercentage >= 80;
});

// Pre-save middleware to auto-calculate completion
learningProgressSchema.pre('save', function(next) {
  // Calculate section completion percentage
  const sections = this.sectionsCompleted;
  const completedSections = Object.values(sections).filter(v => v === true).length;
  const totalSections = Object.keys(sections).length;
  
  // Combine section completion with read position
  const sectionPercentage = (completedSections / totalSections) * 50;
  const readPercentage = (this.lastReadPosition / 100) * 50;
  
  this.completionPercentage = Math.min(100, Math.round(sectionPercentage + readPercentage));
  
  // Update status based on completion
  if (this.completionPercentage === 0) {
    this.status = 'not_started';
  } else if (this.completionPercentage >= 100) {
    this.status = 'completed';
    if (!this.completedAt) {
      this.completedAt = new Date();
    }
    // Auto-unlock MCQ on completion
    if (!this.mcqUnlocked) {
      this.mcqUnlocked = true;
      this.mcqUnlockedAt = new Date();
    }
  } else {
    this.status = 'in_progress';
  }
  
  next();
});

// Static method to get or create progress
learningProgressSchema.statics.getOrCreate = async function(userId, options) {
  const { moduleId, unitId, topicId } = options;
  
  const query = { userId };
  if (unitId) query.unitId = unitId;
  else if (moduleId) query.moduleId = moduleId;
  else if (topicId) query.topicId = topicId;
  
  let progress = await this.findOne(query);
  
  if (!progress) {
    progress = await this.create({
      userId,
      moduleId,
      unitId,
      topicId
    });
  }
  
  return progress;
};

// Static method to check MCQ eligibility
learningProgressSchema.statics.canAccessMCQ = async function(userId, options) {
  const { moduleId, unitId, topicId } = options;
  
  const query = { userId };
  if (unitId) query.unitId = unitId;
  else if (moduleId) query.moduleId = moduleId;
  else if (topicId) query.topicId = topicId;
  
  const progress = await this.findOne(query);
  
  if (!progress) {
    return { allowed: false, reason: 'Learning not started', progress: null };
  }
  
  if (progress.mcqUnlocked) {
    return { allowed: true, reason: 'MCQ unlocked', progress };
  }
  
  if (progress.status === 'completed') {
    return { allowed: true, reason: 'Learning completed', progress };
  }
  
  if (progress.completionPercentage >= 80) {
    return { allowed: true, reason: 'Sufficient progress', progress };
  }
  
  return {
    allowed: false,
    reason: `Complete at least 80% of learning content. Current progress: ${progress.completionPercentage}%`,
    progress
  };
};

// Static method to get module completion summary
learningProgressSchema.statics.getModuleProgress = async function(userId, moduleId) {
  const LearningUnit = require('./LearningUnit');
  
  // Get all units in this module
  const units = await LearningUnit.find({ moduleId, isActive: true, status: 'published' });
  const unitIds = units.map(u => u._id);
  
  // Get progress for all units
  const progressRecords = await this.find({
    userId,
    unitId: { $in: unitIds }
  });
  
  const progressMap = {};
  progressRecords.forEach(p => {
    progressMap[p.unitId.toString()] = p;
  });
  
  // Calculate overall module progress
  let totalPercentage = 0;
  let completedUnits = 0;
  
  const unitProgress = units.map(unit => {
    const progress = progressMap[unit._id.toString()];
    if (progress) {
      totalPercentage += progress.completionPercentage;
      if (progress.status === 'completed') completedUnits++;
      return {
        unitId: unit._id,
        title: unit.title,
        status: progress.status,
        completionPercentage: progress.completionPercentage,
        mcqUnlocked: progress.mcqUnlocked
      };
    }
    return {
      unitId: unit._id,
      title: unit.title,
      status: 'not_started',
      completionPercentage: 0,
      mcqUnlocked: false
    };
  });
  
  const overallPercentage = units.length > 0 
    ? Math.round(totalPercentage / units.length) 
    : 0;
  
  return {
    moduleId,
    totalUnits: units.length,
    completedUnits,
    overallPercentage,
    mcqUnlocked: overallPercentage >= 80,
    unitProgress
  };
};

module.exports = mongoose.model('LearningProgress', learningProgressSchema);
