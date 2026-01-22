const mongoose = require('mongoose');

/**
 * Formula sub-schema for mathematical formulas
 */
const formulaSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: [100, 'Formula name cannot exceed 100 characters']
  },
  expression: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  variables: [{
    symbol: String,
    meaning: String
  }]
}, { _id: false });

/**
 * Shortcut sub-schema for quick tricks and tips
 */
const shortcutSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: [150, 'Shortcut title cannot exceed 150 characters']
  },
  description: {
    type: String,
    required: true,
    trim: true
  },
  whenToUse: {
    type: String,
    trim: true
  },
  example: {
    type: String,
    trim: true
  }
}, { _id: false });

/**
 * Example sub-schema for worked examples
 */
const exampleSchema = new mongoose.Schema({
  title: {
    type: String,
    trim: true,
    maxlength: [200, 'Example title cannot exceed 200 characters']
  },
  problem: {
    type: String,
    required: true,
    trim: true
  },
  solution: {
    type: String,
    required: true,
    trim: true
  },
  explanation: {
    type: String,
    trim: true
  },
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    default: 'medium'
  }
}, { _id: false });

/**
 * Main LearningUnit Schema
 */
const learningUnitSchema = new mongoose.Schema({
  moduleId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Module',
    required: [true, 'Learning unit must belong to a module'],
    index: true
  },
  title: {
    type: String,
    required: [true, 'Learning unit title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  slug: {
    type: String,
    trim: true,
    lowercase: true
  },
  theoryContent: {
    type: String,
    required: [true, 'Theory content is required'],
    trim: true
  },
  summary: {
    type: String,
    trim: true,
    maxlength: [1000, 'Summary cannot exceed 1000 characters']
  },
  formulas: [formulaSchema],
  shortcuts: [shortcutSchema],
  examples: [exampleSchema],
  keyPoints: [{
    type: String,
    trim: true,
    maxlength: [500, 'Each key point cannot exceed 500 characters']
  }],
  estimatedTime: {
    type: Number, // Time in minutes
    required: [true, 'Estimated time is required'],
    min: [1, 'Estimated time must be at least 1 minute'],
    default: 10
  },
  order: {
    type: Number,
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
  difficulty: {
    type: String,
    enum: ['basic', 'intermediate', 'advanced'],
    default: 'basic'
  },
  tags: [{
    type: String,
    trim: true,
    maxlength: [50, 'Each tag cannot exceed 50 characters']
  }],
  relatedUnits: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'LearningUnit'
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
learningUnitSchema.index({ moduleId: 1, order: 1 });
learningUnitSchema.index({ moduleId: 1, status: 1 });
learningUnitSchema.index({ moduleId: 1, isActive: 1 });
learningUnitSchema.index({ title: 'text', theoryContent: 'text', tags: 'text' });

// Virtual for formula count
learningUnitSchema.virtual('formulaCount').get(function() {
  return this.formulas ? this.formulas.length : 0;
});

// Virtual for example count
learningUnitSchema.virtual('exampleCount').get(function() {
  return this.examples ? this.examples.length : 0;
});

// Virtual for shortcut count
learningUnitSchema.virtual('shortcutCount').get(function() {
  return this.shortcuts ? this.shortcuts.length : 0;
});

// Pre-save: Generate slug from title
learningUnitSchema.pre('save', function(next) {
  if (this.isModified('title') && !this.slug) {
    this.slug = this.title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();
  }
  next();
});

// Pre-save: Set publishedAt when status changes to published
learningUnitSchema.pre('save', function(next) {
  if (this.isModified('status')) {
    if (this.status === 'published' && !this.publishedAt) {
      this.publishedAt = new Date();
    } else if (this.status === 'draft') {
      this.publishedAt = null;
    }
  }
  next();
});

// Pre-save: Auto-calculate order for new units
learningUnitSchema.pre('save', async function(next) {
  if (this.isNew && this.order === 0) {
    const LearningUnit = this.constructor;
    const maxOrderUnit = await LearningUnit.findOne({ moduleId: this.moduleId })
      .sort({ order: -1 })
      .select('order');
    this.order = maxOrderUnit ? maxOrderUnit.order + 1 : 1;
  }
  next();
});

// Static method to get units by module
learningUnitSchema.statics.getByModule = function(moduleId, options = {}) {
  const { includeInactive = false, status } = options;
  
  const query = { moduleId };
  
  if (!includeInactive) {
    query.isActive = true;
  }
  
  if (status) {
    query.status = status;
  }
  
  return this.find(query).sort({ order: 1 });
};

// Static method to reorder units
learningUnitSchema.statics.reorderUnits = async function(moduleId, unitOrders) {
  const bulkOps = unitOrders.map(({ unitId, order }) => ({
    updateOne: {
      filter: { _id: unitId, moduleId },
      update: { $set: { order } }
    }
  }));
  
  return this.bulkWrite(bulkOps);
};

module.exports = mongoose.model('LearningUnit', learningUnitSchema);
