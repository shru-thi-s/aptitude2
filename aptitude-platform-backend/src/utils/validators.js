
const { body, param, query } = require('express-validator');
// Validator for updating a question (admin)
exports.updateQuestionValidator = [
  body('questionText')
    .optional()
    .trim()
    .isLength({ min: 10 }).withMessage('Question text must be at least 10 characters'),
  body('options')
    .optional()
    .isArray({ min: 4, max: 4 }).withMessage('Exactly 4 options are required'),
  body('options.*')
    .optional()
    .trim()
    .notEmpty().withMessage('All options must be provided'),
  body('correctOptionIndex')
    .optional()
    .isInt({ min: 0, max: 3 }).withMessage('Correct option index must be between 0 and 3'),
  body('explanation')
    .optional()
    .trim(),
  body('topicId')
    .optional()
    .isMongoId().withMessage('Invalid topic ID'),
  body('difficultyLevel')
    .optional()
    .isIn(['Basic', 'Intermediate', 'Advanced']).withMessage('Invalid difficulty level')
];

// Auth validators
exports.registerValidator = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ min: 2, max: 50 }).withMessage('Name must be between 2 and 50 characters'),
  
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please provide a valid email')
    .normalizeEmail(),
  
  body('password')
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  
  body('role')
    .optional()
    .isIn(['student', 'instructor', 'admin']).withMessage('Invalid role')
];

exports.loginValidator = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please provide a valid email')
    .normalizeEmail(),
  
  body('password')
    .notEmpty().withMessage('Password is required')
];

// Topic validators
exports.createTopicValidator = [
  body('domain')
    .notEmpty().withMessage('Domain is required')
    .isIn(['Quantitative Aptitude', 'Logical Reasoning', 'Verbal Ability', 'Data Interpretation', 'General Knowledge'])
    .withMessage('Invalid domain'),
  
  body('title')
    .trim()
    .notEmpty().withMessage('Title is required')
    .isLength({ min: 3, max: 200 }).withMessage('Title must be between 3 and 200 characters'),
  
  body('description')
    .trim()
    .notEmpty().withMessage('Description is required'),
  
  body('difficultyLevel')
    .notEmpty().withMessage('Difficulty level is required')
    .isIn(['Basic', 'Intermediate', 'Advanced']).withMessage('Invalid difficulty level')
];

// Question validators
exports.createQuestionValidator = [
  body('questionText')
    .trim()
    .notEmpty().withMessage('Question text is required')
    .isLength({ min: 10 }).withMessage('Question text must be at least 10 characters'),
  
  body('options')
    .isArray({ min: 4, max: 4 }).withMessage('Exactly 4 options are required'),
  
  body('options.*')
    .trim()
    .notEmpty().withMessage('All options must be provided'),
  
  body('correctOptionIndex')
    .notEmpty().withMessage('Correct option index is required')
    .isInt({ min: 0, max: 3 }).withMessage('Correct option index must be between 0 and 3'),
  
  body('explanation')
    .trim()
    .notEmpty().withMessage('Explanation is required'),
  
  body('topicId')
    .notEmpty().withMessage('Topic ID is required')
    .isMongoId().withMessage('Invalid topic ID'),
  
  body('difficultyLevel')
    .notEmpty().withMessage('Difficulty level is required')
    .isIn(['Basic', 'Intermediate', 'Advanced']).withMessage('Invalid difficulty level')
];

// Attempt validators
exports.submitAttemptValidator = [
  body('questionId')
    .notEmpty().withMessage('Question ID is required')
    .isMongoId().withMessage('Invalid question ID'),
  
  body('selectedOption')
    .notEmpty().withMessage('Selected option is required')
    .isInt({ min: 0, max: 3 }).withMessage('Selected option must be between 0 and 3'),
  
  body('timeTaken')
    .optional()
    .isInt({ min: 0 }).withMessage('Time taken must be a positive number')
];

// MongoDB ID validator
exports.mongoIdValidator = [
  param('id')
    .isMongoId().withMessage('Invalid ID format')
];

// Query validators
exports.paginationValidator = [
  query('page')
    .optional()
    .isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100')
];

// Admin validators
exports.adminCreateUserValidator = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ min: 2, max: 50 }).withMessage('Name must be between 2 and 50 characters'),
  
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Please provide a valid email')
    .normalizeEmail(),
  
  body('password')
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  
  body('role')
    .optional()
    .isIn(['student', 'instructor', 'admin']).withMessage('Invalid role. Must be student, instructor, or admin')
];

exports.updateRoleValidator = [
  param('id')
    .isMongoId().withMessage('Invalid user ID format'),
  
  body('role')
    .notEmpty().withMessage('Role is required')
    .isIn(['student', 'instructor', 'admin']).withMessage('Invalid role. Must be student, instructor, or admin')
];

exports.updateStatusValidator = [
  param('id')
    .isMongoId().withMessage('Invalid user ID format'),
  
  body('isActive')
    .notEmpty().withMessage('isActive is required')
    .isBoolean().withMessage('isActive must be a boolean')
];

exports.bulkStatusValidator = [
  body('userIds')
    .isArray({ min: 1 }).withMessage('userIds must be a non-empty array'),
  
  body('userIds.*')
    .isMongoId().withMessage('All userIds must be valid MongoDB IDs'),
  
  body('isActive')
    .notEmpty().withMessage('isActive is required')
    .isBoolean().withMessage('isActive must be a boolean')
];

// Course validators
const validCourseCategories = [
  'Quantitative Aptitude',
  'Logical Reasoning',
  'Verbal Ability',
  'Data Interpretation',
  'General Knowledge',
  'Programming',
  'Interview Preparation'
];

exports.createCourseValidator = [
  body('title')
    .trim()
    .notEmpty().withMessage('Course title is required')
    .isLength({ min: 3, max: 200 }).withMessage('Title must be between 3 and 200 characters'),
  
  body('description')
    .trim()
    .notEmpty().withMessage('Course description is required')
    .isLength({ min: 10, max: 5000 }).withMessage('Description must be between 10 and 5000 characters'),
  
  body('shortDescription')
    .optional()
    .trim()
    .isLength({ max: 300 }).withMessage('Short description cannot exceed 300 characters'),
  
  body('category')
    .notEmpty().withMessage('Category is required')
    .isIn(validCourseCategories).withMessage(`Category must be one of: ${validCourseCategories.join(', ')}`),
  
  body('difficulty')
    .optional()
    .isIn(['Beginner', 'Intermediate', 'Advanced']).withMessage('Difficulty must be Beginner, Intermediate, or Advanced'),
  
  body('duration')
    .optional()
    .isInt({ min: 0 }).withMessage('Duration must be a positive number'),
  
  body('tags')
    .optional()
    .isArray().withMessage('Tags must be an array'),
  
  body('tags.*')
    .optional()
    .trim()
    .isLength({ min: 1, max: 50 }).withMessage('Each tag must be between 1 and 50 characters'),
  
  body('order')
    .optional()
    .isInt({ min: 0 }).withMessage('Order must be a non-negative integer')
];

exports.updateCourseValidator = [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 3, max: 200 }).withMessage('Title must be between 3 and 200 characters'),
  
  body('description')
    .optional()
    .trim()
    .isLength({ min: 10, max: 5000 }).withMessage('Description must be between 10 and 5000 characters'),
  
  body('shortDescription')
    .optional()
    .trim()
    .isLength({ max: 300 }).withMessage('Short description cannot exceed 300 characters'),
  
  body('category')
    .optional()
    .isIn(validCourseCategories).withMessage(`Category must be one of: ${validCourseCategories.join(', ')}`),
  
  body('difficulty')
    .optional()
    .isIn(['Beginner', 'Intermediate', 'Advanced']).withMessage('Difficulty must be Beginner, Intermediate, or Advanced'),
  
  body('duration')
    .optional()
    .isInt({ min: 0 }).withMessage('Duration must be a positive number'),
  
  body('tags')
    .optional()
    .isArray().withMessage('Tags must be an array'),
  
  body('tags.*')
    .optional()
    .trim()
    .isLength({ min: 1, max: 50 }).withMessage('Each tag must be between 1 and 50 characters'),
  
  body('order')
    .optional()
    .isInt({ min: 0 }).withMessage('Order must be a non-negative integer')
];

exports.courseTopicsValidator = [
  body('topicIds')
    .isArray({ min: 1 }).withMessage('topicIds must be a non-empty array'),
  
  body('topicIds.*')
    .isMongoId().withMessage('All topicIds must be valid MongoDB IDs')
];

exports.courseOrderValidator = [
  body('order')
    .notEmpty().withMessage('Order is required')
    .isInt({ min: 0 }).withMessage('Order must be a non-negative integer')
];

// Module validators
const validModuleDifficulties = ['basic', 'intermediate', 'advanced'];

exports.courseIdValidator = [
  param('courseId')
    .isMongoId().withMessage('Invalid course ID format')
];

exports.createModuleValidator = [
  body('title')
    .trim()
    .notEmpty().withMessage('Module title is required')
    .isLength({ min: 2, max: 200 }).withMessage('Title must be between 2 and 200 characters'),
  
  body('description')
    .optional()
    .trim()
    .isLength({ max: 2000 }).withMessage('Description cannot exceed 2000 characters'),
  
  body('difficulty')
    .optional()
    .isIn(validModuleDifficulties).withMessage(`Difficulty must be one of: ${validModuleDifficulties.join(', ')}`),
  
  body('order')
    .optional()
    .isInt({ min: 0 }).withMessage('Order must be a non-negative integer'),
  
  body('duration')
    .optional()
    .isInt({ min: 0 }).withMessage('Duration must be a positive number'),
  
  body('learningObjectives')
    .optional()
    .isArray().withMessage('Learning objectives must be an array'),
  
  body('learningObjectives.*')
    .optional()
    .trim()
    .isLength({ min: 1, max: 500 }).withMessage('Each learning objective must be between 1 and 500 characters')
];

exports.updateModuleValidator = [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 2, max: 200 }).withMessage('Title must be between 2 and 200 characters'),
  
  body('description')
    .optional()
    .trim()
    .isLength({ max: 2000 }).withMessage('Description cannot exceed 2000 characters'),
  
  body('difficulty')
    .optional()
    .isIn(validModuleDifficulties).withMessage(`Difficulty must be one of: ${validModuleDifficulties.join(', ')}`),
  
  body('order')
    .optional()
    .isInt({ min: 0 }).withMessage('Order must be a non-negative integer'),
  
  body('duration')
    .optional()
    .isInt({ min: 0 }).withMessage('Duration must be a positive number'),
  
  body('learningObjectives')
    .optional()
    .isArray().withMessage('Learning objectives must be an array'),
  
  body('learningObjectives.*')
    .optional()
    .trim()
    .isLength({ min: 1, max: 500 }).withMessage('Each learning objective must be between 1 and 500 characters')
];

exports.reorderModulesValidator = [
  body('moduleOrders')
    .isArray({ min: 1 }).withMessage('moduleOrders must be a non-empty array'),
  
  body('moduleOrders.*.moduleId')
    .isMongoId().withMessage('Each moduleId must be a valid MongoDB ID'),
  
  body('moduleOrders.*.order')
    .isInt({ min: 0 }).withMessage('Each order must be a non-negative integer')
];

exports.moduleTopicsValidator = [
  body('topicIds')
    .isArray({ min: 1 }).withMessage('topicIds must be a non-empty array'),
  
  body('topicIds.*')
    .isMongoId().withMessage('All topicIds must be valid MongoDB IDs')
];

exports.modulePrerequisitesValidator = [
  body('prerequisiteIds')
    .isArray().withMessage('prerequisiteIds must be an array'),
  
  body('prerequisiteIds.*')
    .optional()
    .isMongoId().withMessage('All prerequisiteIds must be valid MongoDB IDs')
];

// Learning Unit validators
exports.moduleIdValidator = [
  param('moduleId')
    .isMongoId().withMessage('Invalid module ID format')
];

exports.createLearningUnitValidator = [
  body('title')
    .trim()
    .notEmpty().withMessage('Learning unit title is required')
    .isLength({ min: 2, max: 200 }).withMessage('Title must be between 2 and 200 characters'),
  
  body('theoryContent')
    .trim()
    .notEmpty().withMessage('Theory content is required')
    .isLength({ min: 10 }).withMessage('Theory content must be at least 10 characters'),
  
  body('summary')
    .optional()
    .trim()
    .isLength({ max: 1000 }).withMessage('Summary cannot exceed 1000 characters'),
  
  body('estimatedTime')
    .optional()
    .isInt({ min: 1 }).withMessage('Estimated time must be at least 1 minute'),
  
  body('difficulty')
    .optional()
    .isIn(['basic', 'intermediate', 'advanced']).withMessage('Difficulty must be basic, intermediate, or advanced'),
  
  body('order')
    .optional()
    .isInt({ min: 0 }).withMessage('Order must be a non-negative integer'),
  
  body('formulas')
    .optional()
    .isArray().withMessage('Formulas must be an array'),
  
  body('formulas.*.name')
    .optional()
    .trim()
    .notEmpty().withMessage('Formula name is required')
    .isLength({ max: 100 }).withMessage('Formula name cannot exceed 100 characters'),
  
  body('formulas.*.expression')
    .optional()
    .trim()
    .notEmpty().withMessage('Formula expression is required'),
  
  body('shortcuts')
    .optional()
    .isArray().withMessage('Shortcuts must be an array'),
  
  body('shortcuts.*.title')
    .optional()
    .trim()
    .notEmpty().withMessage('Shortcut title is required')
    .isLength({ max: 150 }).withMessage('Shortcut title cannot exceed 150 characters'),
  
  body('shortcuts.*.description')
    .optional()
    .trim()
    .notEmpty().withMessage('Shortcut description is required'),
  
  body('examples')
    .optional()
    .isArray().withMessage('Examples must be an array'),
  
  body('examples.*.problem')
    .optional()
    .trim()
    .notEmpty().withMessage('Example problem is required'),
  
  body('examples.*.solution')
    .optional()
    .trim()
    .notEmpty().withMessage('Example solution is required'),
  
  body('keyPoints')
    .optional()
    .isArray().withMessage('Key points must be an array'),
  
  body('keyPoints.*')
    .optional()
    .trim()
    .isLength({ min: 1, max: 500 }).withMessage('Each key point must be between 1 and 500 characters'),
  
  body('tags')
    .optional()
    .isArray().withMessage('Tags must be an array'),
  
  body('tags.*')
    .optional()
    .trim()
    .isLength({ min: 1, max: 50 }).withMessage('Each tag must be between 1 and 50 characters')
];

exports.updateLearningUnitValidator = [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 2, max: 200 }).withMessage('Title must be between 2 and 200 characters'),
  
  body('theoryContent')
    .optional()
    .trim()
    .isLength({ min: 10 }).withMessage('Theory content must be at least 10 characters'),
  
  body('summary')
    .optional()
    .trim()
    .isLength({ max: 1000 }).withMessage('Summary cannot exceed 1000 characters'),
  
  body('estimatedTime')
    .optional()
    .isInt({ min: 1 }).withMessage('Estimated time must be at least 1 minute'),
  
  body('difficulty')
    .optional()
    .isIn(['basic', 'intermediate', 'advanced']).withMessage('Difficulty must be basic, intermediate, or advanced'),
  
  body('order')
    .optional()
    .isInt({ min: 0 }).withMessage('Order must be a non-negative integer'),
  
  body('keyPoints')
    .optional()
    .isArray().withMessage('Key points must be an array'),
  
  body('keyPoints.*')
    .optional()
    .trim()
    .isLength({ min: 1, max: 500 }).withMessage('Each key point must be between 1 and 500 characters'),
  
  body('tags')
    .optional()
    .isArray().withMessage('Tags must be an array'),
  
  body('tags.*')
    .optional()
    .trim()
    .isLength({ min: 1, max: 50 }).withMessage('Each tag must be between 1 and 50 characters')
];

exports.reorderLearningUnitsValidator = [
  body('unitOrders')
    .isArray({ min: 1 }).withMessage('unitOrders must be a non-empty array'),
  
  body('unitOrders.*.unitId')
    .isMongoId().withMessage('Each unitId must be a valid MongoDB ID'),
  
  body('unitOrders.*.order')
    .isInt({ min: 0 }).withMessage('Each order must be a non-negative integer')
];

exports.formulasValidator = [
  body('formulas')
    .isArray({ min: 1 }).withMessage('formulas must be a non-empty array'),
  
  body('formulas.*.name')
    .trim()
    .notEmpty().withMessage('Formula name is required')
    .isLength({ max: 100 }).withMessage('Formula name cannot exceed 100 characters'),
  
  body('formulas.*.expression')
    .trim()
    .notEmpty().withMessage('Formula expression is required'),
  
  body('formulas.*.description')
    .optional()
    .trim()
    .isLength({ max: 500 }).withMessage('Description cannot exceed 500 characters')
];

exports.shortcutsValidator = [
  body('shortcuts')
    .isArray({ min: 1 }).withMessage('shortcuts must be a non-empty array'),
  
  body('shortcuts.*.title')
    .trim()
    .notEmpty().withMessage('Shortcut title is required')
    .isLength({ max: 150 }).withMessage('Shortcut title cannot exceed 150 characters'),
  
  body('shortcuts.*.description')
    .trim()
    .notEmpty().withMessage('Shortcut description is required'),
  
  body('shortcuts.*.whenToUse')
    .optional()
    .trim(),
  
  body('shortcuts.*.example')
    .optional()
    .trim()
];

exports.examplesValidator = [
  body('examples')
    .isArray({ min: 1 }).withMessage('examples must be a non-empty array'),
  
  body('examples.*.title')
    .optional()
    .trim()
    .isLength({ max: 200 }).withMessage('Example title cannot exceed 200 characters'),
  
  body('examples.*.problem')
    .trim()
    .notEmpty().withMessage('Example problem is required'),
  
  body('examples.*.solution')
    .trim()
    .notEmpty().withMessage('Example solution is required'),
  
  body('examples.*.explanation')
    .optional()
    .trim(),
  
  body('examples.*.difficulty')
    .optional()
    .isIn(['easy', 'medium', 'hard']).withMessage('Example difficulty must be easy, medium, or hard')
];

exports.relatedUnitsValidator = [
  body('relatedUnitIds')
    .isArray().withMessage('relatedUnitIds must be an array'),
  
  body('relatedUnitIds.*')
    .optional()
    .isMongoId().withMessage('All relatedUnitIds must be valid MongoDB IDs')
];

// Learning Progress validators
exports.updateReadingProgressValidator = [
  body('readPosition')
    .notEmpty().withMessage('readPosition is required')
    .isFloat({ min: 0, max: 100 }).withMessage('readPosition must be a number between 0 and 100')
];

exports.updateTimeSpentValidator = [
  body('timeSpentSeconds')
    .notEmpty().withMessage('timeSpentSeconds is required')
    .isInt({ min: 0 }).withMessage('timeSpentSeconds must be a positive integer')
];

exports.sectionParamValidator = [
  param('section')
    .isIn(['theory', 'formulas', 'shortcuts', 'examples'])
    .withMessage('section must be one of: theory, formulas, shortcuts, examples')
];

exports.noteValidator = [
  body('content')
    .trim()
    .notEmpty().withMessage('Note content is required')
    .isLength({ max: 2000 }).withMessage('Note cannot exceed 2000 characters'),
  
  body('position')
    .optional()
    .isFloat({ min: 0, max: 100 }).withMessage('position must be a number between 0 and 100')
];

exports.noteIndexValidator = [
  param('noteIndex')
    .isInt({ min: 0 }).withMessage('noteIndex must be a non-negative integer')
];

// Admin MCQ validators
exports.createAdminMCQValidator = [
  body('courseId')
    .optional()
    .isMongoId().withMessage('Invalid courseId format'),
  
  body('moduleId')
    .optional()
    .isMongoId().withMessage('Invalid moduleId format'),
  
  body('unitId')
    .optional()
    .isMongoId().withMessage('Invalid unitId format'),
  
  body('topicId')
    .optional()
    .isMongoId().withMessage('Invalid topicId format'),
  
  body('difficulty')
    .notEmpty().withMessage('Difficulty is required')
    .isIn(['basic', 'intermediate', 'advanced']).withMessage('Difficulty must be basic, intermediate, or advanced'),
  
  body('questionText')
    .trim()
    .notEmpty().withMessage('Question text is required')
    .isLength({ min: 10, max: 2000 }).withMessage('Question text must be between 10 and 2000 characters'),
  
  body('options')
    .notEmpty().withMessage('Options are required'),
  
  body('options.A')
    .trim()
    .notEmpty().withMessage('Option A is required'),
  
  body('options.B')
    .trim()
    .notEmpty().withMessage('Option B is required'),
  
  body('options.C')
    .trim()
    .notEmpty().withMessage('Option C is required'),
  
  body('options.D')
    .trim()
    .notEmpty().withMessage('Option D is required'),
  
  body('correctOption')
    .notEmpty().withMessage('Correct option is required')
    .isIn(['A', 'B', 'C', 'D']).withMessage('Correct option must be A, B, C, or D'),
  
  body('explanation')
    .trim()
    .notEmpty().withMessage('Explanation is required')
    .isLength({ min: 10 }).withMessage('Explanation must be at least 10 characters'),
  
  body('computationSteps')
    .optional()
    .isArray().withMessage('computationSteps must be an array'),
  
  body('computationSteps.*.step')
    .optional()
    .isInt({ min: 1 }).withMessage('Step number must be a positive integer'),
  
  body('computationSteps.*.description')
    .optional()
    .trim()
    .notEmpty().withMessage('Step description is required'),
  
  body('tags')
    .optional()
    .isArray().withMessage('tags must be an array'),
  
  body('tags.*')
    .optional()
    .trim()
    .isLength({ max: 50 }).withMessage('Each tag cannot exceed 50 characters'),
  
  body('category')
    .optional()
    .trim()
    .isLength({ max: 100 }).withMessage('Category cannot exceed 100 characters'),
  
  body('status')
    .optional()
    .isIn(['draft', 'published', 'archived']).withMessage('Status must be draft, published, or archived')
];

exports.updateAdminMCQValidator = [
  body('courseId')
    .optional()
    .isMongoId().withMessage('Invalid courseId format'),
  
  body('moduleId')
    .optional()
    .isMongoId().withMessage('Invalid moduleId format'),
  
  body('unitId')
    .optional()
    .isMongoId().withMessage('Invalid unitId format'),
  
  body('topicId')
    .optional()
    .isMongoId().withMessage('Invalid topicId format'),
  
  body('difficulty')
    .optional()
    .isIn(['basic', 'intermediate', 'advanced']).withMessage('Difficulty must be basic, intermediate, or advanced'),
  
  body('questionText')
    .optional()
    .trim()
    .isLength({ min: 10, max: 2000 }).withMessage('Question text must be between 10 and 2000 characters'),
  
  body('options.A')
    .optional()
    .trim()
    .notEmpty().withMessage('Option A cannot be empty'),
  
  body('options.B')
    .optional()
    .trim()
    .notEmpty().withMessage('Option B cannot be empty'),
  
  body('options.C')
    .optional()
    .trim()
    .notEmpty().withMessage('Option C cannot be empty'),
  
  body('options.D')
    .optional()
    .trim()
    .notEmpty().withMessage('Option D cannot be empty'),
  
  body('correctOption')
    .optional()
    .isIn(['A', 'B', 'C', 'D']).withMessage('Correct option must be A, B, C, or D'),
  
  body('explanation')
    .optional()
    .trim()
    .isLength({ min: 10 }).withMessage('Explanation must be at least 10 characters'),
  
  body('status')
    .optional()
    .isIn(['draft', 'published', 'archived']).withMessage('Status must be draft, published, or archived'),
  
  body('isActive')
    .optional()
    .isBoolean().withMessage('isActive must be a boolean')
];

exports.bulkMCQValidator = [
  body('questions')
    .isArray({ min: 1, max: 100 }).withMessage('questions must be an array with 1-100 items'),
  
  body('questions.*.difficulty')
    .notEmpty().withMessage('Each question requires difficulty')
    .isIn(['basic', 'intermediate', 'advanced']).withMessage('Difficulty must be basic, intermediate, or advanced'),
  
  body('questions.*.questionText')
    .trim()
    .notEmpty().withMessage('Each question requires questionText')
    .isLength({ min: 10 }).withMessage('Question text must be at least 10 characters'),
  
  body('questions.*.options')
    .notEmpty().withMessage('Each question requires options'),
  
  body('questions.*.options.A')
    .trim()
    .notEmpty().withMessage('Each question requires Option A'),
  
  body('questions.*.options.B')
    .trim()
    .notEmpty().withMessage('Each question requires Option B'),
  
  body('questions.*.options.C')
    .trim()
    .notEmpty().withMessage('Each question requires Option C'),
  
  body('questions.*.options.D')
    .trim()
    .notEmpty().withMessage('Each question requires Option D'),
  
  body('questions.*.correctOption')
    .notEmpty().withMessage('Each question requires correctOption')
    .isIn(['A', 'B', 'C', 'D']).withMessage('correctOption must be A, B, C, or D'),
  
  body('questions.*.explanation')
    .trim()
    .notEmpty().withMessage('Each question requires explanation')
];
