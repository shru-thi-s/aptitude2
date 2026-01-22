const mongoose = require('mongoose');

/**
 * Content Version Schema
 * Stores snapshots of content at specific points in time
 * Supports versioning for LearningUnits, Modules, and Courses
 */
const contentVersionSchema = new mongoose.Schema({
  // Reference to the original document
  documentId: {
    type: mongoose.Schema.Types.ObjectId,
    required: [true, 'Document ID is required'],
    index: true
  },
  // Type of document being versioned
  documentType: {
    type: String,
    required: true,
    enum: ['LearningUnit', 'Module', 'Course'],
    index: true
  },
  // Version number (auto-incremented per document)
  version: {
    type: Number,
    required: true,
    min: 1
  },
  // Semantic version for major.minor.patch tracking
  semanticVersion: {
    major: { type: Number, default: 1 },
    minor: { type: Number, default: 0 },
    patch: { type: Number, default: 0 }
  },
  // Version label (e.g., "Initial Release", "Grammar Fix", "Major Update")
  label: {
    type: String,
    trim: true,
    maxlength: [100, 'Label cannot exceed 100 characters']
  },
  // Change description
  changeDescription: {
    type: String,
    trim: true,
    maxlength: [1000, 'Change description cannot exceed 1000 characters']
  },
  // Type of change
  changeType: {
    type: String,
    enum: ['major', 'minor', 'patch', 'initial'],
    default: 'patch'
  },
  // Complete snapshot of the document at this version
  snapshot: {
    type: mongoose.Schema.Types.Mixed,
    required: true
  },
  // Diff from previous version (optional, for space optimization)
  diff: {
    type: mongoose.Schema.Types.Mixed
  },
  // Status of this version
  status: {
    type: String,
    enum: ['draft', 'published', 'archived', 'superseded'],
    default: 'draft'
  },
  // Is this the current active version?
  isCurrent: {
    type: Boolean,
    default: false,
    index: true
  },
  // Tracking
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  publishedAt: {
    type: Date,
    default: null
  },
  publishedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  // Metadata for tracking impact
  metadata: {
    fieldsChanged: [{ type: String }],
    contentSizeBytes: { type: Number },
    previousVersion: { type: Number }
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Compound indexes for efficient queries
contentVersionSchema.index({ documentId: 1, documentType: 1, version: -1 });
contentVersionSchema.index({ documentId: 1, isCurrent: 1 });
contentVersionSchema.index({ documentType: 1, status: 1 });
contentVersionSchema.index({ createdAt: -1 });

// Virtual for full semantic version string
contentVersionSchema.virtual('semanticVersionString').get(function() {
  const sv = this.semanticVersion;
  return `${sv.major}.${sv.minor}.${sv.patch}`;
});

// Static method to get next version number for a document
contentVersionSchema.statics.getNextVersion = async function(documentId, documentType) {
  const lastVersion = await this.findOne({ documentId, documentType })
    .sort({ version: -1 })
    .select('version semanticVersion')
    .lean();

  return {
    version: lastVersion ? lastVersion.version + 1 : 1,
    lastSemanticVersion: lastVersion?.semanticVersion || { major: 0, minor: 0, patch: 0 }
  };
};

// Static method to create a new version
contentVersionSchema.statics.createVersion = async function(options) {
  const {
    documentId,
    documentType,
    snapshot,
    changeType = 'patch',
    label,
    changeDescription,
    createdBy,
    publish = false
  } = options;

  // Get next version number
  const { version, lastSemanticVersion } = await this.getNextVersion(documentId, documentType);

  // Calculate new semantic version
  const semanticVersion = { ...lastSemanticVersion };
  switch (changeType) {
    case 'major':
      semanticVersion.major += 1;
      semanticVersion.minor = 0;
      semanticVersion.patch = 0;
      break;
    case 'minor':
      semanticVersion.minor += 1;
      semanticVersion.patch = 0;
      break;
    case 'patch':
    default:
      semanticVersion.patch += 1;
      break;
    case 'initial':
      semanticVersion.major = 1;
      semanticVersion.minor = 0;
      semanticVersion.patch = 0;
      break;
  }

  // Calculate fields changed (compare with last version if exists)
  let fieldsChanged = [];
  if (version > 1) {
    const previousVersion = await this.findOne({ documentId, documentType, version: version - 1 });
    if (previousVersion) {
      fieldsChanged = this.calculateChangedFields(previousVersion.snapshot, snapshot);
    }
  }

  // Mark previous current version as superseded
  if (publish) {
    await this.updateMany(
      { documentId, documentType, isCurrent: true },
      { isCurrent: false, status: 'superseded' }
    );
  }

  // Create new version
  const newVersion = await this.create({
    documentId,
    documentType,
    version,
    semanticVersion,
    label: label || `Version ${version}`,
    changeDescription,
    changeType: version === 1 ? 'initial' : changeType,
    snapshot,
    status: publish ? 'published' : 'draft',
    isCurrent: publish,
    createdBy,
    publishedAt: publish ? new Date() : null,
    publishedBy: publish ? createdBy : null,
    metadata: {
      fieldsChanged,
      contentSizeBytes: JSON.stringify(snapshot).length,
      previousVersion: version > 1 ? version - 1 : null
    }
  });

  return newVersion;
};

// Static method to calculate changed fields
contentVersionSchema.statics.calculateChangedFields = function(oldSnapshot, newSnapshot) {
  const changedFields = [];
  const allKeys = new Set([...Object.keys(oldSnapshot || {}), ...Object.keys(newSnapshot || {})]);

  for (const key of allKeys) {
    // Skip internal fields
    if (['_id', '__v', 'createdAt', 'updatedAt'].includes(key)) continue;

    const oldVal = JSON.stringify(oldSnapshot?.[key]);
    const newVal = JSON.stringify(newSnapshot?.[key]);

    if (oldVal !== newVal) {
      changedFields.push(key);
    }
  }

  return changedFields;
};

// Static method to get version history
contentVersionSchema.statics.getHistory = async function(documentId, documentType, options = {}) {
  const { limit = 20, includeSnapshots = false } = options;

  let projection = {
    version: 1,
    semanticVersion: 1,
    label: 1,
    changeDescription: 1,
    changeType: 1,
    status: 1,
    isCurrent: 1,
    createdBy: 1,
    createdAt: 1,
    publishedAt: 1,
    'metadata.fieldsChanged': 1
  };

  if (includeSnapshots) {
    projection.snapshot = 1;
  }

  const versions = await this.find({ documentId, documentType })
    .select(projection)
    .sort({ version: -1 })
    .limit(limit)
    .populate('createdBy', 'name email')
    .lean();

  return versions;
};

// Static method to get a specific version
contentVersionSchema.statics.getVersion = async function(documentId, documentType, version) {
  const doc = await this.findOne({ documentId, documentType, version })
    .populate('createdBy', 'name email')
    .populate('publishedBy', 'name email');

  if (!doc) {
    const error = new Error(`Version ${version} not found`);
    error.statusCode = 404;
    throw error;
  }

  return doc;
};

// Static method to restore a version
contentVersionSchema.statics.restoreVersion = async function(documentId, documentType, version, restoredBy) {
  const versionDoc = await this.findOne({ documentId, documentType, version });

  if (!versionDoc) {
    const error = new Error(`Version ${version} not found`);
    error.statusCode = 404;
    throw error;
  }

  // Create a new version with the restored content
  const restoredVersion = await this.createVersion({
    documentId,
    documentType,
    snapshot: versionDoc.snapshot,
    changeType: 'minor',
    label: `Restored from v${version}`,
    changeDescription: `Content restored from version ${version} (${versionDoc.label})`,
    createdBy: restoredBy,
    publish: true
  });

  return restoredVersion;
};

// Static method to compare two versions
contentVersionSchema.statics.compareVersions = async function(documentId, documentType, version1, version2) {
  const [v1, v2] = await Promise.all([
    this.findOne({ documentId, documentType, version: version1 }),
    this.findOne({ documentId, documentType, version: version2 })
  ]);

  if (!v1 || !v2) {
    const error = new Error('One or both versions not found');
    error.statusCode = 404;
    throw error;
  }

  const changedFields = this.calculateChangedFields(v1.snapshot, v2.snapshot);

  return {
    version1: {
      version: v1.version,
      label: v1.label,
      createdAt: v1.createdAt
    },
    version2: {
      version: v2.version,
      label: v2.label,
      createdAt: v2.createdAt
    },
    changedFields,
    comparison: changedFields.map(field => ({
      field,
      version1Value: v1.snapshot[field],
      version2Value: v2.snapshot[field]
    }))
  };
};

module.exports = mongoose.model('ContentVersion', contentVersionSchema);
