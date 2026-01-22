const ContentVersion = require('../models/ContentVersion');
const LearningUnit = require('../models/LearningUnit');
const Module = require('../models/Module');
const Course = require('../models/Course');
const LearningProgress = require('../models/LearningProgress');

/**
 * Content Versioning Service
 * Manages version control for learning content
 */

// Model mapping for dynamic loading
const MODELS = {
  LearningUnit,
  Module,
  Course
};

/**
 * Create a version snapshot of a document
 */
exports.createVersion = async (documentId, documentType, options = {}) => {
  const {
    changeType = 'patch',
    label,
    changeDescription,
    createdBy,
    publish = false
  } = options;

  // Validate document type
  if (!MODELS[documentType]) {
    const error = new Error(`Invalid document type: ${documentType}`);
    error.statusCode = 400;
    throw error;
  }

  // Get current document
  const Model = MODELS[documentType];
  const document = await Model.findById(documentId).lean();

  if (!document) {
    const error = new Error(`${documentType} not found`);
    error.statusCode = 404;
    throw error;
  }

  // Create version
  const version = await ContentVersion.createVersion({
    documentId,
    documentType,
    snapshot: document,
    changeType,
    label,
    changeDescription,
    createdBy,
    publish
  });

  return version;
};

/**
 * Auto-version before update (middleware helper)
 */
exports.autoVersionBeforeUpdate = async (documentId, documentType, userId) => {
  // Check if there's already a version for current state
  const currentDoc = await MODELS[documentType].findById(documentId).lean();
  if (!currentDoc) return null;

  // Get the latest version
  const latestVersion = await ContentVersion.findOne({
    documentId,
    documentType
  }).sort({ version: -1 });

  // If no versions exist, create initial version
  if (!latestVersion) {
    return await ContentVersion.createVersion({
      documentId,
      documentType,
      snapshot: currentDoc,
      changeType: 'initial',
      label: 'Initial Version',
      changeDescription: 'Auto-captured initial state',
      createdBy: userId,
      publish: true
    });
  }

  // Check if content has actually changed
  const changedFields = ContentVersion.calculateChangedFields(
    latestVersion.snapshot,
    currentDoc
  );

  if (changedFields.length > 0) {
    return await ContentVersion.createVersion({
      documentId,
      documentType,
      snapshot: currentDoc,
      changeType: 'patch',
      label: 'Auto-saved Version',
      changeDescription: `Auto-captured before edit. Changed: ${changedFields.join(', ')}`,
      createdBy: userId,
      publish: false
    });
  }

  return null;
};

/**
 * Get version history for a document
 */
exports.getVersionHistory = async (documentId, documentType, options = {}) => {
  return ContentVersion.getHistory(documentId, documentType, options);
};

/**
 * Get a specific version
 */
exports.getVersion = async (documentId, documentType, version) => {
  return ContentVersion.getVersion(documentId, documentType, version);
};

/**
 * Get current published version
 */
exports.getCurrentVersion = async (documentId, documentType) => {
  const version = await ContentVersion.findOne({
    documentId,
    documentType,
    isCurrent: true
  }).populate('createdBy', 'name email');

  return version;
};

/**
 * Publish a draft version
 */
exports.publishVersion = async (documentId, documentType, version, publishedBy) => {
  const versionDoc = await ContentVersion.findOne({
    documentId,
    documentType,
    version
  });

  if (!versionDoc) {
    const error = new Error('Version not found');
    error.statusCode = 404;
    throw error;
  }

  if (versionDoc.status === 'published' && versionDoc.isCurrent) {
    return versionDoc; // Already published and current
  }

  // Mark all other versions as not current
  await ContentVersion.updateMany(
    { documentId, documentType, isCurrent: true },
    { isCurrent: false, status: 'superseded' }
  );

  // Publish this version
  versionDoc.status = 'published';
  versionDoc.isCurrent = true;
  versionDoc.publishedAt = new Date();
  versionDoc.publishedBy = publishedBy;
  await versionDoc.save();

  // Also update the actual document to match this version's snapshot
  const Model = MODELS[documentType];
  if (Model) {
    const { _id, __v, createdAt, updatedAt, ...snapshotData } = versionDoc.snapshot;
    await Model.findByIdAndUpdate(documentId, snapshotData);
  }

  return versionDoc;
};

/**
 * Restore a previous version
 */
exports.restoreVersion = async (documentId, documentType, version, restoredBy) => {
  return ContentVersion.restoreVersion(documentId, documentType, version, restoredBy);
};

/**
 * Compare two versions
 */
exports.compareVersions = async (documentId, documentType, version1, version2) => {
  return ContentVersion.compareVersions(documentId, documentType, version1, version2);
};

/**
 * Get users affected by version change
 * Returns users who have started/completed the content on an older version
 */
exports.getUsersAffectedByChange = async (documentId, documentType, fromVersion) => {
  // Get the version document to find when it was created
  const versionDoc = await ContentVersion.findOne({
    documentId,
    documentType,
    version: fromVersion
  });

  if (!versionDoc) {
    return { affected: [], count: 0 };
  }

  // Build query based on document type
  let progressQuery = {};
  
  if (documentType === 'LearningUnit') {
    progressQuery.unitId = documentId;
  } else if (documentType === 'Module') {
    progressQuery.moduleId = documentId;
  }

  // Find users who completed before this version was created
  progressQuery.completedAt = { $lt: versionDoc.createdAt };
  progressQuery.status = 'completed';

  const affectedProgress = await LearningProgress.find(progressQuery)
    .populate('userId', 'name email')
    .select('userId completedAt completionPercentage')
    .lean();

  return {
    affected: affectedProgress.map(p => ({
      user: p.userId,
      completedAt: p.completedAt,
      completionPercentage: p.completionPercentage,
      completedOnVersion: fromVersion - 1 // Approximate
    })),
    count: affectedProgress.length
  };
};

/**
 * Track which version a user completed
 * Call this when user completes learning content
 */
exports.trackUserCompletion = async (userId, documentId, documentType) => {
  const currentVersion = await ContentVersion.findOne({
    documentId,
    documentType,
    isCurrent: true
  });

  if (!currentVersion) {
    // No versioning yet, create initial version
    const Model = MODELS[documentType];
    const document = await Model.findById(documentId).lean();
    if (document) {
      await ContentVersion.createVersion({
        documentId,
        documentType,
        snapshot: document,
        changeType: 'initial',
        label: 'Initial Version',
        createdBy: document.createdBy || userId,
        publish: true
      });
    }
    return { version: 1 };
  }

  return { version: currentVersion.version };
};

/**
 * Get version statistics
 */
exports.getVersionStats = async (documentType = null) => {
  const matchStage = documentType ? { documentType } : {};

  const stats = await ContentVersion.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: '$documentType',
        totalVersions: { $sum: 1 },
        publishedVersions: {
          $sum: { $cond: [{ $eq: ['$status', 'published'] }, 1, 0] }
        },
        draftVersions: {
          $sum: { $cond: [{ $eq: ['$status', 'draft'] }, 1, 0] }
        },
        uniqueDocuments: { $addToSet: '$documentId' },
        avgVersionsPerDoc: { $avg: '$version' },
        lastVersionDate: { $max: '$createdAt' }
      }
    },
    {
      $project: {
        _id: 0,
        documentType: '$_id',
        totalVersions: 1,
        publishedVersions: 1,
        draftVersions: 1,
        uniqueDocuments: { $size: '$uniqueDocuments' },
        avgVersionsPerDoc: { $round: ['$avgVersionsPerDoc', 1] },
        lastVersionDate: 1
      }
    }
  ]);

  return stats;
};

/**
 * Clean up old draft versions (maintenance)
 * Keeps the last N drafts per document
 */
exports.cleanupOldDrafts = async (keepCount = 5) => {
  // Get all documents with versions
  const documents = await ContentVersion.aggregate([
    { $match: { status: 'draft' } },
    {
      $group: {
        _id: { documentId: '$documentId', documentType: '$documentType' },
        versions: { $push: { _id: '$_id', version: '$version' } },
        count: { $sum: 1 }
      }
    },
    { $match: { count: { $gt: keepCount } } }
  ]);

  let deletedCount = 0;

  for (const doc of documents) {
    // Sort versions descending and get IDs to delete (all except last keepCount)
    const sortedVersions = doc.versions.sort((a, b) => b.version - a.version);
    const toDelete = sortedVersions.slice(keepCount).map(v => v._id);

    if (toDelete.length > 0) {
      const result = await ContentVersion.deleteMany({ _id: { $in: toDelete } });
      deletedCount += result.deletedCount;
    }
  }

  return { deletedCount };
};
