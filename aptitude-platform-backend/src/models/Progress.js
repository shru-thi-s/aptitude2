const mongoose = require('mongoose');

const progressSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required']
  },
  topicId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Topic',
    required: [true, 'Topic ID is required']
  },
  difficultyLevel: {
    type: String,
    enum: ['Basic', 'Intermediate', 'Advanced'],
    required: [true, 'Difficulty level is required']
  },
  totalAttempts: {
    type: Number,
    default: 0
  },
  correctAttempts: {
    type: Number,
    default: 0
  },
  accuracy: {
    type: Number,
    default: 0,
    min: 0,
    max: 100
  },
  averageTimeTaken: {
    type: Number,
    default: 0,
    comment: 'Average time in seconds'
  },
  isCompleted: {
    type: Boolean,
    default: false
  },
  lastAttemptedAt: {
    type: Date
  },
  strongAreas: [String],
  weakAreas: [String]
}, {
  timestamps: true
});

// Ensure unique progress per user-topic-level combination
progressSchema.index({ userId: 1, topicId: 1, difficultyLevel: 1 }, { unique: true });

// Method to calculate accuracy
progressSchema.methods.calculateAccuracy = function() {
  if (this.totalAttempts === 0) {
    this.accuracy = 0;
  } else {
    this.accuracy = Math.round((this.correctAttempts / this.totalAttempts) * 100);
  }
};

module.exports = mongoose.model('Progress', progressSchema);
