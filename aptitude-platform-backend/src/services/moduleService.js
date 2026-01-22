const Module = require('../models/Module');
const Course = require('../models/Course');

/**
 * Module Service - Handles all module-related business logic
 */

// Verify course exists and is accessible
const verifyCourseExists = async (courseId) => {
  const course = await Course.findById(courseId);
  if (!course) {
    const error = new Error('Course not found');
    error.statusCode = 404;
    throw error;
  }
  return course;
};

// Create a new module
exports.createModule = async (courseId, moduleData, adminId) => {
  // Verify course exists
  await verifyCourseExists(courseId);

  const module = await Module.create({
    ...moduleData,
    courseId,
    createdBy: adminId,
    updatedBy: adminId
  });

  return module;
};

// Get all modules for a course (admin view)
exports.getModulesByCourse = async (courseId, options = {}) => {
  const {
    includeInactive = false,
    status,
    difficulty
  } = options;

  // Verify course exists
  await verifyCourseExists(courseId);

  // Build query
  const query = { courseId };
  
  if (!includeInactive) {
    query.isActive = true;
  }
  
  if (status) {
    query.status = status;
  }
  
  if (difficulty) {
    query.difficulty = difficulty;
  }

  const modules = await Module.find(query)
    .populate('topics', 'title domain difficultyLevel')
    .populate('prerequisites', 'title order')
    .populate('createdBy', 'name')
    .populate('updatedBy', 'name')
    .sort({ order: 1 });

  return modules;
};

// Get published modules for a course (student view)
exports.getPublishedModulesByCourse = async (courseId) => {
  // Verify course exists and is published
  const course = await Course.findById(courseId);
  if (!course) {
    const error = new Error('Course not found');
    error.statusCode = 404;
    throw error;
  }
  
  if (course.status !== 'published' || !course.isActive) {
    const error = new Error('Course not available');
    error.statusCode = 404;
    throw error;
  }

  const modules = await Module.find({
    courseId,
    status: 'published',
    isActive: true
  })
    .populate('topics', 'title domain difficultyLevel')
    .select('-createdBy -updatedBy -isActive')
    .sort({ order: 1 });

  return modules;
};

// Get single module by ID
exports.getModuleById = async (moduleId, isAdmin = false) => {
  let query = Module.findById(moduleId)
    .populate('courseId', 'title category status')
    .populate('topics', 'title domain difficultyLevel description')
    .populate('prerequisites', 'title order difficulty');

  if (isAdmin) {
    query = query
      .populate('createdBy', 'name email')
      .populate('updatedBy', 'name email');
  }

  const module = await query;
  
  if (!module) {
    const error = new Error('Module not found');
    error.statusCode = 404;
    throw error;
  }

  // Non-admin users can only view published modules
  if (!isAdmin && (module.status !== 'published' || !module.isActive)) {
    const error = new Error('Module not found');
    error.statusCode = 404;
    throw error;
  }

  return module;
};

// Update module
exports.updateModule = async (moduleId, updateData, adminId) => {
  // Remove fields that shouldn't be updated directly
  const { courseId, status, createdBy, ...safeUpdateData } = updateData;

  const module = await Module.findByIdAndUpdate(
    moduleId,
    {
      ...safeUpdateData,
      updatedBy: adminId
    },
    { new: true, runValidators: true }
  )
    .populate('courseId', 'title category')
    .populate('createdBy', 'name')
    .populate('updatedBy', 'name');

  if (!module) {
    const error = new Error('Module not found');
    error.statusCode = 404;
    throw error;
  }

  return module;
};

// Publish module
exports.publishModule = async (moduleId, adminId) => {
  const module = await Module.findById(moduleId);
  
  if (!module) {
    const error = new Error('Module not found');
    error.statusCode = 404;
    throw error;
  }

  if (module.status === 'published') {
    const error = new Error('Module is already published');
    error.statusCode = 400;
    throw error;
  }

  // Validate module has minimum requirements
  if (!module.title) {
    const error = new Error('Module must have a title before publishing');
    error.statusCode = 400;
    throw error;
  }

  module.status = 'published';
  module.publishedAt = new Date();
  module.updatedBy = adminId;
  await module.save();

  return module;
};

// Unpublish module
exports.unpublishModule = async (moduleId, adminId) => {
  const module = await Module.findById(moduleId);
  
  if (!module) {
    const error = new Error('Module not found');
    error.statusCode = 404;
    throw error;
  }

  if (module.status === 'draft') {
    const error = new Error('Module is already in draft status');
    error.statusCode = 400;
    throw error;
  }

  module.status = 'draft';
  module.publishedAt = null;
  module.updatedBy = adminId;
  await module.save();

  return module;
};

// Reorder modules within a course
exports.reorderModules = async (courseId, moduleOrders, adminId) => {
  // Verify course exists
  await verifyCourseExists(courseId);

  // Validate all modules belong to this course
  const moduleIds = moduleOrders.map(m => m.moduleId);
  const modules = await Module.find({
    _id: { $in: moduleIds },
    courseId
  });

  if (modules.length !== moduleIds.length) {
    const error = new Error('Some modules do not belong to this course');
    error.statusCode = 400;
    throw error;
  }

  // Perform bulk update
  await Module.reorderModules(courseId, moduleOrders);

  // Update the updatedBy field for all reordered modules
  await Module.updateMany(
    { _id: { $in: moduleIds } },
    { updatedBy: adminId }
  );

  // Return updated modules
  return Module.find({ courseId, isActive: true }).sort({ order: 1 });
};

// Delete module (soft delete)
exports.deleteModule = async (moduleId, adminId) => {
  const module = await Module.findById(moduleId);
  
  if (!module) {
    const error = new Error('Module not found');
    error.statusCode = 404;
    throw error;
  }

  module.isActive = false;
  module.updatedBy = adminId;
  await module.save();

  return { message: 'Module deleted successfully' };
};

// Hard delete module (permanent)
exports.hardDeleteModule = async (moduleId) => {
  const module = await Module.findByIdAndDelete(moduleId);
  
  if (!module) {
    const error = new Error('Module not found');
    error.statusCode = 404;
    throw error;
  }

  // Remove this module from prerequisites of other modules
  await Module.updateMany(
    { prerequisites: moduleId },
    { $pull: { prerequisites: moduleId } }
  );

  return { message: 'Module permanently deleted' };
};

// Add topics to module
exports.addTopicsToModule = async (moduleId, topicIds, adminId) => {
  const module = await Module.findById(moduleId);
  
  if (!module) {
    const error = new Error('Module not found');
    error.statusCode = 404;
    throw error;
  }

  // Add unique topics only
  const existingTopics = module.topics.map(t => t.toString());
  const newTopics = topicIds.filter(id => !existingTopics.includes(id));
  
  module.topics.push(...newTopics);
  module.updatedBy = adminId;
  await module.save();

  return module;
};

// Remove topics from module
exports.removeTopicsFromModule = async (moduleId, topicIds, adminId) => {
  const module = await Module.findById(moduleId);
  
  if (!module) {
    const error = new Error('Module not found');
    error.statusCode = 404;
    throw error;
  }

  module.topics = module.topics.filter(t => !topicIds.includes(t.toString()));
  module.updatedBy = adminId;
  await module.save();

  return module;
};

// Set module prerequisites
exports.setPrerequisites = async (moduleId, prerequisiteIds, adminId) => {
  const module = await Module.findById(moduleId);
  
  if (!module) {
    const error = new Error('Module not found');
    error.statusCode = 404;
    throw error;
  }

  // Prevent self-reference
  if (prerequisiteIds.includes(moduleId)) {
    const error = new Error('Module cannot be its own prerequisite');
    error.statusCode = 400;
    throw error;
  }

  // Verify all prerequisites belong to the same course
  const prereqModules = await Module.find({
    _id: { $in: prerequisiteIds },
    courseId: module.courseId
  });

  if (prereqModules.length !== prerequisiteIds.length) {
    const error = new Error('All prerequisites must belong to the same course');
    error.statusCode = 400;
    throw error;
  }

  module.prerequisites = prerequisiteIds;
  module.updatedBy = adminId;
  await module.save();

  return module;
};

// Get module statistics for a course
exports.getModuleStats = async (courseId) => {
  await verifyCourseExists(courseId);

  const stats = await Module.aggregate([
    { $match: { courseId: require('mongoose').Types.ObjectId.createFromHexString(courseId), isActive: true } },
    {
      $group: {
        _id: null,
        totalModules: { $sum: 1 },
        publishedModules: {
          $sum: { $cond: [{ $eq: ['$status', 'published'] }, 1, 0] }
        },
        draftModules: {
          $sum: { $cond: [{ $eq: ['$status', 'draft'] }, 1, 0] }
        },
        totalDuration: { $sum: '$duration' },
        byDifficulty: {
          $push: '$difficulty'
        }
      }
    }
  ]);

  if (stats.length === 0) {
    return {
      totalModules: 0,
      publishedModules: 0,
      draftModules: 0,
      totalDuration: 0,
      byDifficulty: { basic: 0, intermediate: 0, advanced: 0 }
    };
  }

  // Count by difficulty
  const difficultyCount = stats[0].byDifficulty.reduce((acc, diff) => {
    acc[diff] = (acc[diff] || 0) + 1;
    return acc;
  }, { basic: 0, intermediate: 0, advanced: 0 });

  return {
    totalModules: stats[0].totalModules,
    publishedModules: stats[0].publishedModules,
    draftModules: stats[0].draftModules,
    totalDuration: stats[0].totalDuration,
    byDifficulty: difficultyCount
  };
};
