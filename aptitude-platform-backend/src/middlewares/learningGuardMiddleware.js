const LearningProgress = require('../models/LearningProgress');

/**
 * Learning Guard Middleware
 * Enforces learning completion before MCQ access
 */

/**
 * Require learning completion for a unit
 * Checks if user has completed learning content before allowing MCQ access
 */
exports.requireLearningForUnit = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const unitId = req.params.unitId || req.query.unitId || req.body.unitId;

    if (!unitId) {
      return res.status(400).json({
        status: 'error',
        message: 'Unit ID is required to access MCQ'
      });
    }

    const result = await LearningProgress.canAccessMCQ(userId, { unitId });

    if (!result.allowed) {
      return res.status(403).json({
        status: 'error',
        code: 'LEARNING_REQUIRED',
        message: result.reason,
        data: {
          unitId,
          currentProgress: result.progress?.completionPercentage || 0,
          requiredProgress: 80
        }
      });
    }

    // Attach progress to request for use in controller
    req.learningProgress = result.progress;
    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Require learning completion for a module
 */
exports.requireLearningForModule = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const moduleId = req.params.moduleId || req.query.moduleId || req.body.moduleId;

    if (!moduleId) {
      return res.status(400).json({
        status: 'error',
        message: 'Module ID is required to access MCQ'
      });
    }

    const result = await LearningProgress.canAccessMCQ(userId, { moduleId });

    if (!result.allowed) {
      return res.status(403).json({
        status: 'error',
        code: 'LEARNING_REQUIRED',
        message: result.reason,
        data: {
          moduleId,
          currentProgress: result.progress?.completionPercentage || 0,
          requiredProgress: 80
        }
      });
    }

    req.learningProgress = result.progress;
    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Require learning completion for a topic (legacy support)
 */
exports.requireLearningForTopic = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const topicId = req.params.topicId || req.query.topicId || req.body.topicId;

    if (!topicId) {
      return res.status(400).json({
        status: 'error',
        message: 'Topic ID is required to access MCQ'
      });
    }

    const result = await LearningProgress.canAccessMCQ(userId, { topicId });

    if (!result.allowed) {
      return res.status(403).json({
        status: 'error',
        code: 'LEARNING_REQUIRED',
        message: result.reason,
        data: {
          topicId,
          currentProgress: result.progress?.completionPercentage || 0,
          requiredProgress: 80
        }
      });
    }

    req.learningProgress = result.progress;
    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Soft check - allows access but adds warning if learning not completed
 * Useful for gradual rollout or optional learning-first flow
 */
exports.suggestLearningFirst = async (req, res, next) => {
  try {
    const userId = req.user?._id;
    
    if (!userId) {
      return next(); // Skip check for unauthenticated users
    }

    // Try to get relevant ID from various sources
    const unitId = req.params.unitId || req.query.unitId || req.body.unitId;
    const moduleId = req.params.moduleId || req.query.moduleId || req.body.moduleId;
    const topicId = req.params.topicId || req.query.topicId || req.body.topicId;

    if (!unitId && !moduleId && !topicId) {
      return next();
    }

    const options = {};
    if (unitId) options.unitId = unitId;
    else if (moduleId) options.moduleId = moduleId;
    else if (topicId) options.topicId = topicId;

    const result = await LearningProgress.canAccessMCQ(userId, options);

    // Always allow, but attach warning if learning not completed
    req.learningWarning = result.allowed ? null : {
      message: 'Consider completing the learning content first for better understanding',
      currentProgress: result.progress?.completionPercentage || 0,
      recommendedProgress: 80
    };

    next();
  } catch (error) {
    // Don't block on errors, just continue
    next();
  }
};

/**
 * Configurable learning requirement
 * @param {Object} options - Configuration options
 * @param {number} options.requiredPercentage - Minimum completion percentage (default: 80)
 * @param {boolean} options.strict - Whether to block or just warn (default: true)
 * @param {string} options.type - Type of ID to check: 'unit', 'module', 'topic'
 */
exports.configurableLearningCheck = (options = {}) => {
  const {
    requiredPercentage = 80,
    strict = true,
    type = 'unit'
  } = options;

  return async (req, res, next) => {
    try {
      const userId = req.user?._id;

      if (!userId) {
        if (strict) {
          return res.status(401).json({
            status: 'error',
            message: 'Authentication required'
          });
        }
        return next();
      }

      // Get ID based on type
      let id;
      switch (type) {
        case 'unit':
          id = req.params.unitId || req.query.unitId || req.body.unitId;
          break;
        case 'module':
          id = req.params.moduleId || req.query.moduleId || req.body.moduleId;
          break;
        case 'topic':
          id = req.params.topicId || req.query.topicId || req.body.topicId;
          break;
      }

      if (!id) {
        if (strict) {
          return res.status(400).json({
            status: 'error',
            message: `${type} ID is required`
          });
        }
        return next();
      }

      const queryOptions = { [type + 'Id']: id };
      const progress = await LearningProgress.findOne({ userId, ...queryOptions });

      const currentPercentage = progress?.completionPercentage || 0;
      const isUnlocked = progress?.mcqUnlocked || false;
      const isCompleted = progress?.status === 'completed';

      const canAccess = isUnlocked || isCompleted || currentPercentage >= requiredPercentage;

      if (!canAccess) {
        if (strict) {
          return res.status(403).json({
            status: 'error',
            code: 'LEARNING_REQUIRED',
            message: `Complete at least ${requiredPercentage}% of learning content before attempting MCQ`,
            data: {
              [type + 'Id']: id,
              currentProgress: currentPercentage,
              requiredProgress: requiredPercentage
            }
          });
        } else {
          req.learningWarning = {
            message: `Recommended: Complete at least ${requiredPercentage}% of learning content`,
            currentProgress: currentPercentage,
            requiredProgress: requiredPercentage
          };
        }
      }

      req.learningProgress = progress;
      next();
    } catch (error) {
      if (strict) {
        next(error);
      } else {
        next(); // Continue on error in non-strict mode
      }
    }
  };
};
