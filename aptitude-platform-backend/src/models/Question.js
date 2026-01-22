const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  // New course/module mapping (primary)
  courseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    index: true
  },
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
  // Legacy topic mapping (for backward compatibility)
  topicId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Topic',
    index: true
  },
  difficulty: {
    type: String,
    enum: ['basic', 'intermediate', 'advanced'],
    required: [true, 'Difficulty level is required'],
    index: true
  },
  // Keep 'level' as alias for backward compatibility
  level: {
    type: String,
    enum: ['basic', 'intermediate', 'advanced']
  },
  questionText: {
    type: String,
    required: [true, 'Question text is required'],
    trim: true
  },
  options: {
    A: { type: String, required: true },
    B: { type: String, required: true },
    C: { type: String, required: true },
    D: { type: String, required: true }
  },
  correctOption: {
    type: String,
    enum: ['A', 'B', 'C', 'D'],
    required: [true, 'Correct option is required']
  },
  explanation: {
    type: String,
    required: [true, 'Explanation is required']
  },
  computationSteps: [{
    step: Number,
    description: String,
    calculation: String
  }],
  // Question metadata
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  category: {
    type: String,
    trim: true
  },
  // Tracking
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  // Status management
  status: {
    type: String,
    enum: ['draft', 'published', 'archived'],
    default: 'draft'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  // Usage statistics
  timesAttempted: {
    type: Number,
    default: 0
  },
  timesCorrect: {
    type: Number,
    default: 0
  },
  averageTimeSpent: {
    type: Number, // in seconds
    default: 0
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for efficient queries
questionSchema.index({ courseId: 1, moduleId: 1, difficulty: 1 });
questionSchema.index({ moduleId: 1, difficulty: 1 });
questionSchema.index({ topicId: 1, level: 1 }); // Legacy index
questionSchema.index({ status: 1, isActive: 1 });
questionSchema.index({ tags: 1 });
questionSchema.index({ createdBy: 1 });

// Virtual for success rate
questionSchema.virtual('successRate').get(function() {
  if (this.timesAttempted === 0) return 0;
  return Math.round((this.timesCorrect / this.timesAttempted) * 100);
});

// Validation: require at least one mapping
questionSchema.pre('save', function() {
  if (!this.courseId && !this.moduleId && !this.topicId && !this.unitId) {
    throw new Error('Question must be mapped to at least one of: courseId, moduleId, unitId, or topicId');
  }
});

module.exports = mongoose.model('Question', questionSchema);
