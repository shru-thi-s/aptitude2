/**
 * Learning Status Utility
 * Manages learning completion status for topic/level combinations
 * Uses localStorage for persistence across page refreshes and sessions
 */

const STORAGE_KEY = 'aptitude_learning_status';

/**
 * Get all learning statuses from storage
 */
const getAllStatuses = () => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : {};
  } catch {
    return {};
  }
};

/**
 * Save all statuses to storage
 */
const saveStatuses = (statuses) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(statuses));
  } catch (err) {
    console.error('Failed to save learning status:', err);
  }
};

/**
 * Generate a unique key for topic/level combination
 */
const getKey = (topicId, level) => `${topicId}_${level}`;

/**
 * Check if learning is completed for a topic/level
 * @param {string} topicId - The topic ID
 * @param {string} level - The difficulty level (basic, intermediate, hard)
 * @returns {boolean} - Whether learning is completed
 */
export const hasCompletedLearning = (topicId, level) => {
  if (!topicId || !level) return false;
  const statuses = getAllStatuses();
  const key = getKey(topicId, level.toLowerCase());
  return statuses[key]?.completed === true;
};

/**
 * Mark learning as completed for a topic/level
 * @param {string} topicId - The topic ID
 * @param {string} level - The difficulty level
 */
export const markLearningCompleted = (topicId, level) => {
  if (!topicId || !level) return;
  const statuses = getAllStatuses();
  const key = getKey(topicId, level.toLowerCase());
  statuses[key] = {
    completed: true,
    completedAt: new Date().toISOString()
  };
  saveStatuses(statuses);
};

/**
 * Clear learning status for a topic/level (useful for retake)
 * @param {string} topicId - The topic ID
 * @param {string} level - The difficulty level
 */
export const clearLearningStatus = (topicId, level) => {
  if (!topicId || !level) return;
  const statuses = getAllStatuses();
  const key = getKey(topicId, level.toLowerCase());
  delete statuses[key];
  saveStatuses(statuses);
};

/**
 * Clear all learning statuses (useful for logout/reset)
 */
export const clearAllLearningStatuses = () => {
  localStorage.removeItem(STORAGE_KEY);
};

/**
 * Get learning status details for a topic/level
 * @param {string} topicId - The topic ID
 * @param {string} level - The difficulty level
 * @returns {object|null} - Status details or null
 */
export const getLearningStatus = (topicId, level) => {
  if (!topicId || !level) return null;
  const statuses = getAllStatuses();
  const key = getKey(topicId, level.toLowerCase());
  return statuses[key] || null;
};

/**
 * Get all completed topic/level combinations
 * @returns {array} - Array of { topicId, level, completedAt }
 */
export const getAllCompletedLearning = () => {
  const statuses = getAllStatuses();
  return Object.entries(statuses)
    .filter(([, status]) => status.completed)
    .map(([key, status]) => {
      const [topicId, level] = key.split('_');
      return { topicId, level, completedAt: status.completedAt };
    });
};
