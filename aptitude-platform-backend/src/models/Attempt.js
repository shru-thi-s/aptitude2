const mongoose = require('mongoose');

const attemptSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required'],
    index: true
  },
  topicId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Topic',
    required: [true, 'Topic ID is required'],
    index: true
  },
  questionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Question',
    required: [true, 'Question ID is required']
  },
  level: {
    type: String,
    enum: ['basic', 'intermediate', 'advanced'],
    required: [true, 'Level is required'],
    index: true
  },
  selectedOption: {
    type: String,
    enum: ['A', 'B', 'C', 'D'],
    required: [true, 'Selected option is required']
  },
  isCorrect: {
    type: Boolean,
    required: true
  },
  attemptedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Compound indexes for efficient queries
attemptSchema.index({ userId: 1, topicId: 1, level: 1 });
attemptSchema.index({ userId: 1, questionId: 1 });
attemptSchema.index({ userId: 1, attemptedAt: -1 });
attemptSchema.index({ attemptedAt: -1 }); // For analytics date filtering
attemptSchema.index({ isCorrect: 1, attemptedAt: -1 }); // For accuracy analytics
attemptSchema.index({ questionId: 1, isCorrect: 1 }); // For question-level stats

// Virtual for analytics - future AI integration ready
attemptSchema.virtual('responseTime').get(function() {
  return this.createdAt - this.attemptedAt;
});

module.exports = mongoose.model('Attempt', attemptSchema);
