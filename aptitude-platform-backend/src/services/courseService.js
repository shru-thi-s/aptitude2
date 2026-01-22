const Course = require('../models/Course');

/**
 * Course Service - Handles all course-related business logic
 */

// Create a new course
exports.createCourse = async (courseData, adminId) => {
  const course = await Course.create({
    ...courseData,
    createdBy: adminId,
    updatedBy: adminId
  });

  return course;
};

// Get all courses (admin view - includes drafts)
exports.getAllCourses = async (options = {}) => {
  const {
    page = 1,
    limit = 20,
    status,
    category,
    difficulty,
    search,
    sortBy = 'createdAt',
    sortOrder = 'desc',
    includeInactive = false
  } = options;

  // Build query
  const query = {};
  
  if (!includeInactive) {
    query.isActive = true;
  }
  
  if (status) {
    query.status = status;
  }
  
  if (category) {
    query.category = category;
  }
  
  if (difficulty) {
    query.difficulty = difficulty;
  }
  
  if (search) {
    query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
      { tags: { $in: [new RegExp(search, 'i')] } }
    ];
  }

  // Calculate pagination
  const skip = (page - 1) * limit;
  
  // Build sort object
  const sort = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

  // Execute query with pagination
  const [courses, totalCount] = await Promise.all([
    Course.find(query)
      .populate('createdBy', 'name email')
      .populate('updatedBy', 'name email')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit)),
    Course.countDocuments(query)
  ]);

  return {
    courses,
    pagination: {
      currentPage: parseInt(page),
      totalPages: Math.ceil(totalCount / limit),
      totalCourses: totalCount,
      hasNextPage: page * limit < totalCount,
      hasPrevPage: page > 1
    }
  };
};

// Get published courses (student view)
exports.getPublishedCourses = async (options = {}) => {
  const {
    page = 1,
    limit = 20,
    category,
    difficulty,
    search,
    sortBy = 'order',
    sortOrder = 'asc'
  } = options;

  // Build query - only published and active courses
  const query = {
    status: 'published',
    isActive: true
  };
  
  if (category) {
    query.category = category;
  }
  
  if (difficulty) {
    query.difficulty = difficulty;
  }
  
  if (search) {
    query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
      { tags: { $in: [new RegExp(search, 'i')] } }
    ];
  }

  // Calculate pagination
  const skip = (page - 1) * limit;
  
  // Build sort object
  const sort = { [sortBy]: sortOrder === 'asc' ? 1 : -1 };

  // Execute query with pagination
  const [courses, totalCount] = await Promise.all([
    Course.find(query)
      .select('-updatedBy -isActive') // Hide admin-only fields
      .populate('createdBy', 'name')
      .populate('topics', 'title domain difficultyLevel')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit)),
    Course.countDocuments(query)
  ]);

  return {
    courses,
    pagination: {
      currentPage: parseInt(page),
      totalPages: Math.ceil(totalCount / limit),
      totalCourses: totalCount,
      hasNextPage: page * limit < totalCount,
      hasPrevPage: page > 1
    }
  };
};

// Get single course by ID
exports.getCourseById = async (courseId, isAdmin = false) => {
  let query = Course.findById(courseId)
    .populate('createdBy', 'name email')
    .populate('topics', 'title domain difficultyLevel description')
    .populate('prerequisites', 'title category difficulty');

  if (isAdmin) {
    query = query.populate('updatedBy', 'name email');
  }

  const course = await query;
  
  if (!course) {
    const error = new Error('Course not found');
    error.statusCode = 404;
    throw error;
  }

  // Non-admin users can only view published courses
  if (!isAdmin && (course.status !== 'published' || !course.isActive)) {
    const error = new Error('Course not found');
    error.statusCode = 404;
    throw error;
  }

  return course;
};

// Update course
exports.updateCourse = async (courseId, updateData, adminId) => {
  // Remove fields that shouldn't be updated directly
  const { status, createdBy, enrollmentCount, ...safeUpdateData } = updateData;

  const course = await Course.findByIdAndUpdate(
    courseId,
    {
      ...safeUpdateData,
      updatedBy: adminId
    },
    { new: true, runValidators: true }
  )
    .populate('createdBy', 'name email')
    .populate('updatedBy', 'name email');

  if (!course) {
    const error = new Error('Course not found');
    error.statusCode = 404;
    throw error;
  }

  return course;
};

// Publish course
exports.publishCourse = async (courseId, adminId) => {
  const course = await Course.findById(courseId);
  
  if (!course) {
    const error = new Error('Course not found');
    error.statusCode = 404;
    throw error;
  }

  if (course.status === 'published') {
    const error = new Error('Course is already published');
    error.statusCode = 400;
    throw error;
  }

  // Validate course has minimum requirements before publishing
  if (!course.title || !course.description || !course.category) {
    const error = new Error('Course must have title, description, and category before publishing');
    error.statusCode = 400;
    throw error;
  }

  course.status = 'published';
  course.publishedAt = new Date();
  course.updatedBy = adminId;
  await course.save();

  return course;
};

// Unpublish course (set to draft)
exports.unpublishCourse = async (courseId, adminId) => {
  const course = await Course.findById(courseId);
  
  if (!course) {
    const error = new Error('Course not found');
    error.statusCode = 404;
    throw error;
  }

  if (course.status === 'draft') {
    const error = new Error('Course is already in draft status');
    error.statusCode = 400;
    throw error;
  }

  course.status = 'draft';
  course.publishedAt = null;
  course.updatedBy = adminId;
  await course.save();

  return course;
};

// Archive course
exports.archiveCourse = async (courseId, adminId) => {
  const course = await Course.findById(courseId);
  
  if (!course) {
    const error = new Error('Course not found');
    error.statusCode = 404;
    throw error;
  }

  course.status = 'archived';
  course.updatedBy = adminId;
  await course.save();

  return course;
};

// Delete course (soft delete)
exports.deleteCourse = async (courseId, adminId) => {
  const course = await Course.findById(courseId);
  
  if (!course) {
    const error = new Error('Course not found');
    error.statusCode = 404;
    throw error;
  }

  course.isActive = false;
  course.updatedBy = adminId;
  await course.save();

  return { message: 'Course deleted successfully' };
};

// Hard delete course (permanent)
exports.hardDeleteCourse = async (courseId) => {
  const course = await Course.findByIdAndDelete(courseId);
  
  if (!course) {
    const error = new Error('Course not found');
    error.statusCode = 404;
    throw error;
  }

  return { message: 'Course permanently deleted' };
};

// Add topics to course
exports.addTopicsToCourse = async (courseId, topicIds, adminId) => {
  const course = await Course.findById(courseId);
  
  if (!course) {
    const error = new Error('Course not found');
    error.statusCode = 404;
    throw error;
  }

  // Add unique topics only
  const existingTopics = course.topics.map(t => t.toString());
  const newTopics = topicIds.filter(id => !existingTopics.includes(id));
  
  course.topics.push(...newTopics);
  course.updatedBy = adminId;
  await course.save();

  return course;
};

// Remove topics from course
exports.removeTopicsFromCourse = async (courseId, topicIds, adminId) => {
  const course = await Course.findById(courseId);
  
  if (!course) {
    const error = new Error('Course not found');
    error.statusCode = 404;
    throw error;
  }

  course.topics = course.topics.filter(t => !topicIds.includes(t.toString()));
  course.updatedBy = adminId;
  await course.save();

  return course;
};

// Update course order
exports.updateCourseOrder = async (courseId, order, adminId) => {
  const course = await Course.findByIdAndUpdate(
    courseId,
    { order, updatedBy: adminId },
    { new: true }
  );

  if (!course) {
    const error = new Error('Course not found');
    error.statusCode = 404;
    throw error;
  }

  return course;
};

// Get course statistics
exports.getCourseStats = async () => {
  const [
    totalCourses,
    publishedCourses,
    draftCourses,
    archivedCourses,
    coursesByCategory,
    coursesByDifficulty
  ] = await Promise.all([
    Course.countDocuments({ isActive: true }),
    Course.countDocuments({ status: 'published', isActive: true }),
    Course.countDocuments({ status: 'draft', isActive: true }),
    Course.countDocuments({ status: 'archived', isActive: true }),
    Course.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]),
    Course.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$difficulty', count: { $sum: 1 } } }
    ])
  ]);

  return {
    totalCourses,
    publishedCourses,
    draftCourses,
    archivedCourses,
    coursesByCategory: coursesByCategory.reduce((acc, curr) => {
      acc[curr._id] = curr.count;
      return acc;
    }, {}),
    coursesByDifficulty: coursesByDifficulty.reduce((acc, curr) => {
      acc[curr._id] = curr.count;
      return acc;
    }, {})
  };
};
