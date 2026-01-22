// Admin login
exports.adminLogin = async (email, password) => {
  // Find admin user only
  const user = await User.findOne({ email, role: 'admin' }).select('+password');
  if (!user) {
    throw new Error('Invalid admin credentials');
  }
  if (!user.isActive) {
    throw new Error('Account is deactivated. Please contact support.');
  }
  const isMatch = await user.matchPassword(password);
  if (!isMatch) {
    throw new Error('Invalid admin credentials');
  }
  user.lastLogin = Date.now();
  await user.save({ validateBeforeSave: false });
  const token = generateToken(user._id, user.role);
  return {
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
    },
    token
  };
};
const User = require('../models/User');
const { generateToken } = require('../middlewares/authMiddleware');

// Register user
exports.register = async (userData) => {
  const { name, email, password, role } = userData;

  // Check if user exists
  const userExists = await User.findOne({ email });
  if (userExists) {
    throw new Error('User already exists with this email');
  }


  // TEMPORARY: Allow self-registration as admin for testing
  const userRole = role || 'student';

  // Create user
  const user = await User.create({
    name,
    email,
    password,
    role: userRole
  });

  // Generate token with role included
  const token = generateToken(user._id, user.role);

  return {
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
    },
    token
  };
};

// Login user
exports.login = async (email, password) => {
  // Check for user
  const user = await User.findOne({ email }).select('+password');

  if (!user) {
    throw new Error('Invalid credentials');
  }

  // Check if user account is active
  if (!user.isActive) {
    throw new Error('Account is deactivated. Please contact support.');
  }

  // Check if password matches
  const isMatch = await user.matchPassword(password);

  if (!isMatch) {
    throw new Error('Invalid credentials');
  }

  // Update last login
  user.lastLogin = Date.now();
  await user.save({ validateBeforeSave: false });

  // Generate token with role included
  const token = generateToken(user._id, user.role);

  return {
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role
    },
    token
  };
};

// Get user profile
exports.getUserProfile = async (userId) => {
  const user = await User.findById(userId);
  
  if (!user) {
    throw new Error('User not found');
  }

  return user;
};

// Update user profile
exports.updateUserProfile = async (userId, updateData) => {
  const user = await User.findByIdAndUpdate(
    userId,
    updateData,
    { new: true, runValidators: true }
  );

  if (!user) {
    throw new Error('User not found');
  }

  return user;
};
