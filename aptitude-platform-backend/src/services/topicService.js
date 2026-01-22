const Topic = require('../models/Topic');
const LearningContent = require('../models/LearningContent');

// Get all topics
exports.getAllTopics = async (filters = {}, pagination = {}) => {
  const { skip = 0, limit = 10 } = pagination;
  
  const query = {};
  if (filters.domain) query.domain = filters.domain;
  if (filters.difficultyLevel) query.difficultyLevel = filters.difficultyLevel;
  if (filters.isPublished !== undefined) query.isPublished = filters.isPublished;

  const topics = await Topic.find(query)
    .sort({ orderIndex: 1, createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .populate('createdBy', 'name email');

  const total = await Topic.countDocuments(query);

  return { topics, total };
};

// Get topic by ID
exports.getTopicById = async (topicId) => {
  const topic = await Topic.findById(topicId).populate('createdBy', 'name email');
  
  if (!topic) {
    throw new Error('Topic not found');
  }

  return topic;
};

// Create topic
exports.createTopic = async (topicData, userId) => {
  const topic = await Topic.create({
    ...topicData,
    createdBy: userId
  });

  return topic;
};

// Update topic
exports.updateTopic = async (topicId, updateData) => {
  const topic = await Topic.findByIdAndUpdate(
    topicId,
    updateData,
    { new: true, runValidators: true }
  );

  if (!topic) {
    throw new Error('Topic not found');
  }

  return topic;
};

// Delete topic
exports.deleteTopic = async (topicId) => {
  const topic = await Topic.findByIdAndDelete(topicId);

  if (!topic) {
    throw new Error('Topic not found');
  }

  // Also delete associated learning content
  await LearningContent.deleteOne({ topicId });

  return topic;
};

// Get learning content for a topic
exports.getLearningContent = async (topicId) => {
  const content = await LearningContent.findOne({ topicId })
    .populate('topicId', 'title domain difficultyLevel')
    .populate('createdBy', 'name email');

  if (!content) {
    throw new Error('Learning content not found for this topic');
  }

  return content;
};

// Create or update learning content
exports.upsertLearningContent = async (topicId, contentData, userId) => {
  // Verify topic exists
  const topic = await Topic.findById(topicId);
  if (!topic) {
    throw new Error('Topic not found');
  }

  // Check if content exists
  let content = await LearningContent.findOne({ topicId });

  if (content) {
    // Update existing content
    content = await LearningContent.findOneAndUpdate(
      { topicId },
      { ...contentData, topicId, createdBy: userId },
      { new: true, runValidators: true }
    );
  } else {
    // Create new content
    content = await LearningContent.create({
      ...contentData,
      topicId,
      createdBy: userId
    });
  }

  return content;
};

// Delete learning content
exports.deleteLearningContent = async (topicId) => {
  const content = await LearningContent.findOneAndDelete({ topicId });

  if (!content) {
    throw new Error('Learning content not found');
  }

  return content;
};
