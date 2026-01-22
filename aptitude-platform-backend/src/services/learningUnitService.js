const LearningUnit = require('../models/LearningUnit');
const Module = require('../models/Module');

/**
 * LearningUnit Service - Handles all learning unit business logic
 */

// Verify module exists
const verifyModuleExists = async (moduleId) => {
  const module = await Module.findById(moduleId);
  if (!module) {
    const error = new Error('Module not found');
    error.statusCode = 404;
    throw error;
  }
  return module;
};

// Create a new learning unit
exports.createLearningUnit = async (moduleId, unitData, adminId) => {
  // Verify module exists
  await verifyModuleExists(moduleId);

  const unit = await LearningUnit.create({
    ...unitData,
    moduleId,
    createdBy: adminId,
    updatedBy: adminId
  });

  return unit;
};

// Get all learning units for a module (admin view)
exports.getUnitsByModule = async (moduleId, options = {}) => {
  const {
    includeInactive = false,
    status,
    difficulty,
    search
  } = options;

  // Verify module exists
  await verifyModuleExists(moduleId);

  // Build query
  const query = { moduleId };
  
  if (!includeInactive) {
    query.isActive = true;
  }
  
  if (status) {
    query.status = status;
  }
  
  if (difficulty) {
    query.difficulty = difficulty;
  }
  
  if (search) {
    query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { tags: { $in: [new RegExp(search, 'i')] } }
    ];
  }

  const units = await LearningUnit.find(query)
    .populate('createdBy', 'name')
    .populate('updatedBy', 'name')
    .populate('relatedUnits', 'title order')
    .sort({ order: 1 });

  return units;
};

// Get published learning units for a module (student view)
exports.getPublishedUnitsByModule = async (moduleId) => {
  // Verify module exists and is published
  const module = await Module.findById(moduleId);
  if (!module) {
    const error = new Error('Module not found');
    error.statusCode = 404;
    throw error;
  }
  
  if (module.status !== 'published' || !module.isActive) {
    const error = new Error('Module not available');
    error.statusCode = 404;
    throw error;
  }

  const units = await LearningUnit.find({
    moduleId,
    status: 'published',
    isActive: true
  })
    .select('-createdBy -updatedBy -isActive')
    .populate('relatedUnits', 'title order slug')
    .sort({ order: 1 });

  return units;
};

// Get single learning unit by ID
exports.getUnitById = async (unitId, isAdmin = false) => {
  let query = LearningUnit.findById(unitId)
    .populate('moduleId', 'title courseId order status')
    .populate('relatedUnits', 'title order slug difficulty');

  if (isAdmin) {
    query = query
      .populate('createdBy', 'name email')
      .populate('updatedBy', 'name email');
  }

  const unit = await query;
  
  if (!unit) {
    const error = new Error('Learning unit not found');
    error.statusCode = 404;
    throw error;
  }

  // Non-admin users can only view published units
  if (!isAdmin && (unit.status !== 'published' || !unit.isActive)) {
    const error = new Error('Learning unit not found');
    error.statusCode = 404;
    throw error;
  }

  return unit;
};

// Update learning unit
exports.updateUnit = async (unitId, updateData, adminId) => {
  // Remove fields that shouldn't be updated directly
  const { moduleId, status, createdBy, ...safeUpdateData } = updateData;

  const unit = await LearningUnit.findByIdAndUpdate(
    unitId,
    {
      ...safeUpdateData,
      updatedBy: adminId
    },
    { new: true, runValidators: true }
  )
    .populate('moduleId', 'title courseId')
    .populate('createdBy', 'name')
    .populate('updatedBy', 'name');

  if (!unit) {
    const error = new Error('Learning unit not found');
    error.statusCode = 404;
    throw error;
  }

  return unit;
};

// Publish learning unit
exports.publishUnit = async (unitId, adminId) => {
  const unit = await LearningUnit.findById(unitId);
  
  if (!unit) {
    const error = new Error('Learning unit not found');
    error.statusCode = 404;
    throw error;
  }

  if (unit.status === 'published') {
    const error = new Error('Learning unit is already published');
    error.statusCode = 400;
    throw error;
  }

  // Validate unit has minimum requirements
  if (!unit.title || !unit.theoryContent) {
    const error = new Error('Learning unit must have title and theory content before publishing');
    error.statusCode = 400;
    throw error;
  }

  unit.status = 'published';
  unit.publishedAt = new Date();
  unit.updatedBy = adminId;
  await unit.save();

  return unit;
};

// Unpublish learning unit
exports.unpublishUnit = async (unitId, adminId) => {
  const unit = await LearningUnit.findById(unitId);
  
  if (!unit) {
    const error = new Error('Learning unit not found');
    error.statusCode = 404;
    throw error;
  }

  if (unit.status === 'draft') {
    const error = new Error('Learning unit is already in draft status');
    error.statusCode = 400;
    throw error;
  }

  unit.status = 'draft';
  unit.publishedAt = null;
  unit.updatedBy = adminId;
  await unit.save();

  return unit;
};

// Reorder learning units within a module
exports.reorderUnits = async (moduleId, unitOrders, adminId) => {
  // Verify module exists
  await verifyModuleExists(moduleId);

  // Validate all units belong to this module
  const unitIds = unitOrders.map(u => u.unitId);
  const units = await LearningUnit.find({
    _id: { $in: unitIds },
    moduleId
  });

  if (units.length !== unitIds.length) {
    const error = new Error('Some learning units do not belong to this module');
    error.statusCode = 400;
    throw error;
  }

  // Perform bulk update
  await LearningUnit.reorderUnits(moduleId, unitOrders);

  // Update the updatedBy field for all reordered units
  await LearningUnit.updateMany(
    { _id: { $in: unitIds } },
    { updatedBy: adminId }
  );

  // Return updated units
  return LearningUnit.find({ moduleId, isActive: true }).sort({ order: 1 });
};

// Delete learning unit (soft delete)
exports.deleteUnit = async (unitId, adminId) => {
  const unit = await LearningUnit.findById(unitId);
  
  if (!unit) {
    const error = new Error('Learning unit not found');
    error.statusCode = 404;
    throw error;
  }

  unit.isActive = false;
  unit.updatedBy = adminId;
  await unit.save();

  // Remove this unit from related units of other units
  await LearningUnit.updateMany(
    { relatedUnits: unitId },
    { $pull: { relatedUnits: unitId } }
  );

  return { message: 'Learning unit deleted successfully' };
};

// Hard delete learning unit (permanent)
exports.hardDeleteUnit = async (unitId) => {
  const unit = await LearningUnit.findByIdAndDelete(unitId);
  
  if (!unit) {
    const error = new Error('Learning unit not found');
    error.statusCode = 404;
    throw error;
  }

  // Remove this unit from related units of other units
  await LearningUnit.updateMany(
    { relatedUnits: unitId },
    { $pull: { relatedUnits: unitId } }
  );

  return { message: 'Learning unit permanently deleted' };
};

// Add formulas to learning unit
exports.addFormulas = async (unitId, formulas, adminId) => {
  const unit = await LearningUnit.findById(unitId);
  
  if (!unit) {
    const error = new Error('Learning unit not found');
    error.statusCode = 404;
    throw error;
  }

  unit.formulas.push(...formulas);
  unit.updatedBy = adminId;
  await unit.save();

  return unit;
};

// Update formulas in learning unit
exports.updateFormulas = async (unitId, formulas, adminId) => {
  const unit = await LearningUnit.findById(unitId);
  
  if (!unit) {
    const error = new Error('Learning unit not found');
    error.statusCode = 404;
    throw error;
  }

  unit.formulas = formulas;
  unit.updatedBy = adminId;
  await unit.save();

  return unit;
};

// Add shortcuts to learning unit
exports.addShortcuts = async (unitId, shortcuts, adminId) => {
  const unit = await LearningUnit.findById(unitId);
  
  if (!unit) {
    const error = new Error('Learning unit not found');
    error.statusCode = 404;
    throw error;
  }

  unit.shortcuts.push(...shortcuts);
  unit.updatedBy = adminId;
  await unit.save();

  return unit;
};

// Update shortcuts in learning unit
exports.updateShortcuts = async (unitId, shortcuts, adminId) => {
  const unit = await LearningUnit.findById(unitId);
  
  if (!unit) {
    const error = new Error('Learning unit not found');
    error.statusCode = 404;
    throw error;
  }

  unit.shortcuts = shortcuts;
  unit.updatedBy = adminId;
  await unit.save();

  return unit;
};

// Add examples to learning unit
exports.addExamples = async (unitId, examples, adminId) => {
  const unit = await LearningUnit.findById(unitId);
  
  if (!unit) {
    const error = new Error('Learning unit not found');
    error.statusCode = 404;
    throw error;
  }

  unit.examples.push(...examples);
  unit.updatedBy = adminId;
  await unit.save();

  return unit;
};

// Update examples in learning unit
exports.updateExamples = async (unitId, examples, adminId) => {
  const unit = await LearningUnit.findById(unitId);
  
  if (!unit) {
    const error = new Error('Learning unit not found');
    error.statusCode = 404;
    throw error;
  }

  unit.examples = examples;
  unit.updatedBy = adminId;
  await unit.save();

  return unit;
};

// Set related units
exports.setRelatedUnits = async (unitId, relatedUnitIds, adminId) => {
  const unit = await LearningUnit.findById(unitId);
  
  if (!unit) {
    const error = new Error('Learning unit not found');
    error.statusCode = 404;
    throw error;
  }

  // Prevent self-reference
  if (relatedUnitIds.includes(unitId)) {
    const error = new Error('Learning unit cannot be related to itself');
    error.statusCode = 400;
    throw error;
  }

  unit.relatedUnits = relatedUnitIds;
  unit.updatedBy = adminId;
  await unit.save();

  return unit;
};

// Get learning unit statistics for a module
exports.getUnitStats = async (moduleId) => {
  await verifyModuleExists(moduleId);

  const stats = await LearningUnit.aggregate([
    { $match: { moduleId: require('mongoose').Types.ObjectId.createFromHexString(moduleId), isActive: true } },
    {
      $group: {
        _id: null,
        totalUnits: { $sum: 1 },
        publishedUnits: {
          $sum: { $cond: [{ $eq: ['$status', 'published'] }, 1, 0] }
        },
        draftUnits: {
          $sum: { $cond: [{ $eq: ['$status', 'draft'] }, 1, 0] }
        },
        totalEstimatedTime: { $sum: '$estimatedTime' },
        totalFormulas: { $sum: { $size: '$formulas' } },
        totalShortcuts: { $sum: { $size: '$shortcuts' } },
        totalExamples: { $sum: { $size: '$examples' } },
        byDifficulty: { $push: '$difficulty' }
      }
    }
  ]);

  if (stats.length === 0) {
    return {
      totalUnits: 0,
      publishedUnits: 0,
      draftUnits: 0,
      totalEstimatedTime: 0,
      totalFormulas: 0,
      totalShortcuts: 0,
      totalExamples: 0,
      byDifficulty: { basic: 0, intermediate: 0, advanced: 0 }
    };
  }

  // Count by difficulty
  const difficultyCount = stats[0].byDifficulty.reduce((acc, diff) => {
    acc[diff] = (acc[diff] || 0) + 1;
    return acc;
  }, { basic: 0, intermediate: 0, advanced: 0 });

  return {
    totalUnits: stats[0].totalUnits,
    publishedUnits: stats[0].publishedUnits,
    draftUnits: stats[0].draftUnits,
    totalEstimatedTime: stats[0].totalEstimatedTime,
    totalFormulas: stats[0].totalFormulas,
    totalShortcuts: stats[0].totalShortcuts,
    totalExamples: stats[0].totalExamples,
    byDifficulty: difficultyCount
  };
};

// Bulk publish units in a module
exports.bulkPublishUnits = async (moduleId, adminId) => {
  await verifyModuleExists(moduleId);

  const result = await LearningUnit.updateMany(
    { 
      moduleId, 
      isActive: true, 
      status: 'draft',
      title: { $exists: true, $ne: '' },
      theoryContent: { $exists: true, $ne: '' }
    },
    { 
      status: 'published', 
      publishedAt: new Date(),
      updatedBy: adminId 
    }
  );

  return {
    modifiedCount: result.modifiedCount,
    message: `${result.modifiedCount} learning units published`
  };
};
