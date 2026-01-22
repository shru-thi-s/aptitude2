const contentVersionService = require('../services/contentVersionService');
const { asyncHandler } = require('../utils/helpers');

/**
 * Content Version Controller
 * Handles HTTP requests for content versioning
 */

// @desc    Create a new version of content
// @route   POST /api/v1/admin/versions
// @access  Private (Admin/Instructor)
exports.createVersion = asyncHandler(async (req, res) => {
  const { documentId, documentType, changeType, label, changeDescription, publish } = req.body;

  const version = await contentVersionService.createVersion(documentId, documentType, {
    changeType,
    label,
    changeDescription,
    createdBy: req.user._id,
    publish
  });

  res.status(201).json({
    status: 'success',
    message: 'Version created successfully',
    data: { version }
  });
});

// @desc    Get version history for a document
// @route   GET /api/v1/admin/versions/:documentType/:documentId
// @access  Private (Admin/Instructor)
exports.getVersionHistory = asyncHandler(async (req, res) => {
  const { documentId, documentType } = req.params;
  const { limit = 20, includeSnapshots = false } = req.query;

  const history = await contentVersionService.getVersionHistory(documentId, documentType, {
    limit: parseInt(limit),
    includeSnapshots: includeSnapshots === 'true'
  });

  res.status(200).json({
    status: 'success',
    results: history.length,
    data: { versions: history }
  });
});

// @desc    Get a specific version
// @route   GET /api/v1/admin/versions/:documentType/:documentId/:version
// @access  Private (Admin/Instructor)
exports.getVersion = asyncHandler(async (req, res) => {
  const { documentId, documentType, version } = req.params;

  const versionDoc = await contentVersionService.getVersion(
    documentId,
    documentType,
    parseInt(version)
  );

  res.status(200).json({
    status: 'success',
    data: { version: versionDoc }
  });
});

// @desc    Get current published version
// @route   GET /api/v1/admin/versions/:documentType/:documentId/current
// @access  Private (Admin/Instructor)
exports.getCurrentVersion = asyncHandler(async (req, res) => {
  const { documentId, documentType } = req.params;

  const version = await contentVersionService.getCurrentVersion(documentId, documentType);

  if (!version) {
    return res.status(404).json({
      status: 'error',
      message: 'No published version found'
    });
  }

  res.status(200).json({
    status: 'success',
    data: { version }
  });
});

// @desc    Publish a draft version
// @route   PATCH /api/v1/admin/versions/:documentType/:documentId/:version/publish
// @access  Private (Admin)
exports.publishVersion = asyncHandler(async (req, res) => {
  const { documentId, documentType, version } = req.params;

  const versionDoc = await contentVersionService.publishVersion(
    documentId,
    documentType,
    parseInt(version),
    req.user._id
  );

  res.status(200).json({
    status: 'success',
    message: `Version ${version} published successfully`,
    data: { version: versionDoc }
  });
});

// @desc    Restore a previous version
// @route   POST /api/v1/admin/versions/:documentType/:documentId/:version/restore
// @access  Private (Admin)
exports.restoreVersion = asyncHandler(async (req, res) => {
  const { documentId, documentType, version } = req.params;

  const restoredVersion = await contentVersionService.restoreVersion(
    documentId,
    documentType,
    parseInt(version),
    req.user._id
  );

  res.status(200).json({
    status: 'success',
    message: `Content restored from version ${version}`,
    data: { version: restoredVersion }
  });
});

// @desc    Compare two versions
// @route   GET /api/v1/admin/versions/:documentType/:documentId/compare
// @access  Private (Admin/Instructor)
exports.compareVersions = asyncHandler(async (req, res) => {
  const { documentId, documentType } = req.params;
  const { version1, version2 } = req.query;

  if (!version1 || !version2) {
    return res.status(400).json({
      status: 'error',
      message: 'version1 and version2 query parameters are required'
    });
  }

  const comparison = await contentVersionService.compareVersions(
    documentId,
    documentType,
    parseInt(version1),
    parseInt(version2)
  );

  res.status(200).json({
    status: 'success',
    data: { comparison }
  });
});

// @desc    Get users affected by version change
// @route   GET /api/v1/admin/versions/:documentType/:documentId/:version/affected-users
// @access  Private (Admin)
exports.getAffectedUsers = asyncHandler(async (req, res) => {
  const { documentId, documentType, version } = req.params;

  const result = await contentVersionService.getUsersAffectedByChange(
    documentId,
    documentType,
    parseInt(version)
  );

  res.status(200).json({
    status: 'success',
    data: result
  });
});

// @desc    Get version statistics
// @route   GET /api/v1/admin/versions/stats
// @access  Private (Admin)
exports.getVersionStats = asyncHandler(async (req, res) => {
  const { documentType } = req.query;

  const stats = await contentVersionService.getVersionStats(documentType);

  res.status(200).json({
    status: 'success',
    data: { stats }
  });
});

// @desc    Cleanup old draft versions
// @route   DELETE /api/v1/admin/versions/cleanup
// @access  Private (Admin)
exports.cleanupDrafts = asyncHandler(async (req, res) => {
  const { keepCount = 5 } = req.query;

  const result = await contentVersionService.cleanupOldDrafts(parseInt(keepCount));

  res.status(200).json({
    status: 'success',
    message: `Cleaned up ${result.deletedCount} old draft versions`,
    data: result
  });
});
