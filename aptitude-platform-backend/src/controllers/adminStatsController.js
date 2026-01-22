// Simple mock for admin dashboard stats
// TODO: Implement real stats aggregation from DB
const User = require('../models/User');
const Topic = require('../models/Topic');
const Attempt = require('../models/Attempt');

module.exports = async (req, res) => {
  // Fetch real stats from DB
  const [totalUsers, activeUsers, studentCount, adminCount, topicCount, totalAttempts] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ isActive: true }),
    User.countDocuments({ role: 'student' }),
    User.countDocuments({ role: 'admin' }),
    Topic.countDocuments(),
    Attempt.countDocuments()
  ]);

  res.json({
    users: {
      total: totalUsers,
      active: activeUsers,
      students: studentCount,
      admins: adminCount
    },
    content: {
      topics: { total: topicCount }
    },
    activity: {
      totalAttempts: totalAttempts
    }
  });
};
