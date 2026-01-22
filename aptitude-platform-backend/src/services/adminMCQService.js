const Topic = require('../models/Topic');
const Question = require('../models/Question');

// Create a new question (admin)
exports.createQuestion = async (data) => {
  // Validate topic association
  if (!data.topicId) throw new Error('Topic is required');
  const topic = await Topic.findById(data.topicId);
  if (!topic) throw new Error('Invalid topic');
  // Convert options array to object for DB
  let optionsObj = data.options;
  if (Array.isArray(data.options)) {
    optionsObj = {
      A: data.options[0] || '',
      B: data.options[1] || '',
      C: data.options[2] || '',
      D: data.options[3] || '',
    };
  }
  // Convert correctOptionIndex to correctOption string
  const correctOption = ['A', 'B', 'C', 'D'][data.correctOptionIndex] || 'A';
  // Convert difficultyLevel to lowercase for schema compatibility if needed
  const difficulty = (data.difficultyLevel || 'Basic').toLowerCase();
  // Create question
  const question = await Question.create({
    ...data,
    options: optionsObj,
    correctOption,
    difficulty,
  });
  return question;
};

// Update a question (admin)
exports.updateQuestion = async (id, data) => {
  if (data.topicId) {
    const topic = await Topic.findById(data.topicId);
    if (!topic) throw new Error('Invalid topic');
  }
  const question = await Question.findByIdAndUpdate(id, data, { new: true });
  if (!question) throw new Error('Question not found');
  return question;
};
