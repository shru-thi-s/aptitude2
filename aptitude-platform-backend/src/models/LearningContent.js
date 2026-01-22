const mongoose = require('mongoose');

const learningContentSchema = new mongoose.Schema({
  topicId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Topic',
    required: [true, 'Topic ID is required'],
    index: true
  },
  level: {
    type: String,
    enum: ['basic', 'intermediate', 'advanced'],
    required: [true, 'Level is required'],
    index: true
  },
  conceptExplanation: {
    type: String,
    required: [true, 'Concept explanation is required'],
    trim: true
  },
  formulas: [{
    type: String,
    trim: true
  }],
  shortcuts: [{
    type: String,
    trim: true
  }],
  workedExample: {
    type: String,
    required: [true, 'Worked example is required'],
    trim: true
  }
}, {
  timestamps: true
});

// Compound unique index: One document per topic per level
learningContentSchema.index({ topicId: 1, level: 1 }, { unique: true });

module.exports = mongoose.model('LearningContent', learningContentSchema);
