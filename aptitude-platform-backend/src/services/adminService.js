const User = require('../models/User');
const Topic = require('../models/Topic');
const Question = require('../models/Question');
const Attempt = require('../models/Attempt');
const Progress = require('../models/Progress');

// Get admin dashboard stats
exports.getDashboardStats = async () => {
  try {
    // Get user statistics
    const totalUsers = await User.countDocuments();
    const activeUsers = await User.countDocuments({ isActive: true });
    const adminUsers = await User.countDocuments({ role: 'admin' });
    const instructorUsers = await User.countDocuments({ role: 'instructor' });
    const studentUsers = await User.countDocuments({ role: 'student' });

    // Get content statistics
    const totalTopics = await Topic.countDocuments();
    const publishedTopics = await Topic.countDocuments({ status: 'published' });
    const totalQuestions = await Question.countDocuments();
    const totalAttempts = await Attempt.countDocuments();

    // Get recent activity (last 30 days)
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const recentAttempts = await Attempt.countDocuments({ createdAt: { $gte: thirtyDaysAgo } });
    const recentUsers = await User.countDocuments({ createdAt: { $gte: thirtyDaysAgo } });

    return {
      users: {
        total: totalUsers,
        active: activeUsers,
        admins: adminUsers,
        instructors: instructorUsers,
        students: studentUsers
      },
      content: {
        topics: {
          total: totalTopics,
          published: publishedTopics
        },
        questions: totalQuestions
      },
      activity: {
        totalAttempts: totalAttempts,
        recentAttempts: recentAttempts,
        recentUsers: recentUsers
      }
    };
  } catch (error) {
    throw new Error(`Failed to get dashboard stats: ${error.message}`);
  }
};

// Get all users (admin view)
exports.getAllUsers = async (options = {}) => {
  try {
    const { page = 1, limit = 10, role, search, sortBy = 'createdAt', sortOrder = 'desc' } = options;

    // Build query
    let query = {};
    if (role) query.role = role;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    // Build sort
    const sort = {};
    sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Execute query
    const users = await User.find(query)
      .select('-password')
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .lean();

    const total = await User.countDocuments(query);

    return {
      users,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    };
  } catch (error) {
    throw new Error(`Failed to get users: ${error.message}`);
  }
};

// Create user (admin only)
exports.createUser = async (userData, adminId) => {
  try {
    const { name, email, password, role } = userData;

    // Check if user exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      throw new Error('User already exists with this email');
    }

    // Create user
    const user = await User.create({
      name,
      email,
      password,
      role: role || 'student',
      createdBy: adminId
    });

    return {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
      createdAt: user.createdAt
    };
  } catch (error) {
    throw new Error(`Failed to create user: ${error.message}`);
  }
};

// Update user (admin only)
exports.updateUser = async (userId, updateData, adminId) => {
  try {
    const allowedFields = ['name', 'email', 'role', 'isActive'];
    const filteredData = {};

    Object.keys(updateData).forEach(key => {
      if (allowedFields.includes(key)) {
        filteredData[key] = updateData[key];
      }
    });

    filteredData.updatedBy = adminId;
    filteredData.updatedAt = new Date();

    const user = await User.findByIdAndUpdate(
      userId,
      filteredData,
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      throw new Error('User not found');
    }

    return user;
  } catch (error) {
    throw new Error(`Failed to update user: ${error.message}`);
  }
};

// Delete user (soft delete, admin only)
exports.deleteUser = async (userId, adminId) => {
  try {
    const user = await User.findByIdAndUpdate(
      userId,
      {
        isActive: false,
        updatedBy: adminId,
        updatedAt: new Date()
      },
      { new: true }
    );

    if (!user) {
      throw new Error('User not found');
    }

    return { message: 'User deactivated successfully' };
  } catch (error) {
    throw new Error(`Failed to delete user: ${error.message}`);
  }
};

// Get user details (admin view)
exports.getUserById = async (userId) => {
  try {
    const user = await User.findById(userId).select('-password');
    if (!user) {
      throw new Error('User not found');
    }

    // Get user's progress and attempt statistics
    const userAttempts = await Attempt.countDocuments({ user: userId });
    const userProgress = await Progress.find({ user: userId }).select('topic accuracy');

    return {
      user,
      stats: {
        totalAttempts: userAttempts,
        topicsProgress: userProgress.length,
        averageAccuracy: userProgress.length > 0
          ? Math.round(userProgress.reduce((sum, p) => sum + p.accuracy, 0) / userProgress.length)
          : 0
      }
    };
  } catch (error) {
    throw new Error(`Failed to get user details: ${error.message}`);
  }
};
