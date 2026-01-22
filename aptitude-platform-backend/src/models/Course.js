const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Course title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  description: {
    type: String,
    required: [true, 'Course description is required'],
    trim: true,
    maxlength: [5000, 'Description cannot exceed 5000 characters']
  },
  shortDescription: {
    type: String,
    trim: true,
    maxlength: [300, 'Short description cannot exceed 300 characters']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: {
      values: [
        'Quantitative Aptitude',
        'Logical Reasoning',
        'Verbal Ability',
        'Data Interpretation',
        'General Knowledge',
        'Programming',
        'Interview Preparation'
      ],
      message: '{VALUE} is not a valid category'
    }
  },
  status: {
    type: String,
    enum: {
      values: ['draft', 'published', 'archived'],
      message: '{VALUE} is not a valid status'
    },
    default: 'draft'
  },
  difficulty: {
    type: String,
    enum: ['Beginner', 'Intermediate', 'Advanced'],
    default: 'Beginner'
  },
  thumbnail: {
    type: String,
    default: null
  },
  duration: {
    type: Number, // Duration in minutes
    default: 0
  },
  topics: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Topic'
  }],
  prerequisites: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course'
  }],
  tags: [{
    type: String,
    trim: true
  }],
  order: {
    type: Number,
    default: 0
  },
  enrollmentCount: {
    type: Number,
    default: 0
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Course must have a creator']
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  publishedAt: {
    type: Date,
    default: null
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for efficient queries
courseSchema.index({ status: 1, isActive: 1 });
courseSchema.index({ category: 1, status: 1 });
courseSchema.index({ createdBy: 1 });
courseSchema.index({ title: 'text', description: 'text', tags: 'text' });

// Virtual for topic count
courseSchema.virtual('topicCount').get(function() {
  return this.topics ? this.topics.length : 0;
});

// Pre-save middleware to set publishedAt when status changes to published
courseSchema.pre('save', function(next) {
  if (this.isModified('status')) {
    if (this.status === 'published' && !this.publishedAt) {
      this.publishedAt = new Date();
    } else if (this.status === 'draft') {
      this.publishedAt = null;
    }
  }
  next();
});

// Static method to get published courses
courseSchema.statics.getPublished = function(options = {}) {
  const { limit, skip, category, difficulty } = options;
  
  const query = { status: 'published', isActive: true };
  
  if (category) query.category = category;
  if (difficulty) query.difficulty = difficulty;
  
  return this.find(query)
    .populate('createdBy', 'name')
    .sort({ order: 1, publishedAt: -1 })
    .skip(skip || 0)
    .limit(limit || 20);
};

module.exports = mongoose.model('Course', courseSchema);
