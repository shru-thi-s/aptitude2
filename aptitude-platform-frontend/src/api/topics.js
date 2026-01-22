// Admin: get all topics (raw)
export const getAllTopics = async () => {
  const response = await api.get('/admin/mcqs/topics/list');
  return response.data;
};
import api from './axios';

// Get all topics
export const getTopics = async () => {
  const response = await api.get('/topics');
  return response.data;
};

// Get learning content for topic and level
export const getLearningContent = async (topicId, level) => {
  const response = await api.get(`/learning-content/${topicId}?level=${level}`);
  return response.data;
};

// Get questions for topic and level
export const getQuestions = async (topicId, level) => {
  const response = await api.get(`/topics/${topicId}/questions?level=${level}`);
  return response.data;
};

// Submit an attempt
export const submitAttempt = async (questionId, selectedOption) => {
  const response = await api.post('/attempts', { questionId, selectedOption });
  return response.data;
};

// Get attempt summary for topic and level
export const getAttemptSummary = async (topicId, level) => {
  const response = await api.get(`/attempts/summary?topicId=${topicId}&level=${level}`);
  return response.data;
};

// Get overall statistics
export const getStatistics = async () => {
  const response = await api.get('/attempts/statistics');
  return response.data;
};
