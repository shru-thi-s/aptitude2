const mongoose = require('mongoose');

const moduleSchema = new mongoose.Schema({
  courseId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Course',
    required: [true, 'Module must belong to a course'],
    index: true
  },
  title: {
    type: String,
    required: [true, 'Module title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [2000, 'Description cannot exceed 2000 characters']
  },
  difficulty: {
    type: String,
    required: [true, 'Difficulty level is required'],
    enum: {
      values: ['basic', 'intermediate', 'advanced'],
      message: '{VALUE} is not a valid difficulty level'
    },
    default: 'basic'
  },
  order: {
    type: Number,
    required: true,
    default: 0
  },
  status: {
    type: String,
    enum: {
      values: ['draft', 'published', 'archived'],
      message: '{VALUE} is not a valid status'
    },
    default: 'draft'
  },
  duration: {
    type: Number, // Duration in minutes
    default: 0
  },
  topics: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Topic'
  }],
  learningObjectives: [{
    type: String,
    trim: true,
    maxlength: [500, 'Each learning objective cannot exceed 500 characters']
  }],
  prerequisites: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Module'
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  publishedAt: {
    type: Date,
    default: null
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Compound indexes for efficient queries
moduleSchema.index({ courseId: 1, order: 1 });
moduleSchema.index({ courseId: 1, status: 1 });
moduleSchema.index({ courseId: 1, isActive: 1 });

// Virtual for topic count
moduleSchema.virtual('topicCount').get(function() {
  return this.topics ? this.topics.length : 0;
});

// Pre-save middleware to set publishedAt when status changes to published
moduleSchema.pre('save', function(next) {
  if (this.isModified('status')) {
    if (this.status === 'published' && !this.publishedAt) {
      this.publishedAt = new Date();
    } else if (this.status === 'draft') {
      this.publishedAt = null;
    }
  }
  next();
});

// Pre-save middleware to auto-calculate order for new modules
moduleSchema.pre('save', async function(next) {
  if (this.isNew && this.order === 0) {
    const Module = this.constructor;
    const maxOrderModule = await Module.findOne({ courseId: this.courseId })
      .sort({ order: -1 })
      .select('order');
    this.order = maxOrderModule ? maxOrderModule.order + 1 : 1;
  }
  next();
});

// Static method to get modules by course
moduleSchema.statics.getByCourse = function(courseId, options = {}) {
  const { includeInactive = false, status } = options;
  
  const query = { courseId };
  
  if (!includeInactive) {
    query.isActive = true;
  }
  
  if (status) {
    query.status = status;
  }
  
  return this.find(query)
    .populate('topics', 'title domain difficultyLevel')
    .sort({ order: 1 });
};

// Static method to reorder modules
moduleSchema.statics.reorderModules = async function(courseId, moduleOrders) {
  const bulkOps = moduleOrders.map(({ moduleId, order }) => ({
    updateOne: {
      filter: { _id: moduleId, courseId },
      update: { $set: { order } }
    }
  }));
  
  return this.bulkWrite(bulkOps);
};

// Cascade delete: Remove module references when course is deleted
moduleSchema.statics.deleteByCourse = function(courseId) {
  return this.updateMany(
    { courseId },
    { isActive: false }
  );
};

module.exports = mongoose.model('Module', moduleSchema);
