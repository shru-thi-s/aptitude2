import React, { useState, useEffect } from 'react';
import { FaChartBar, FaUsers, FaBook, FaTrophy, FaDownload } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { getDashboardStats } from '../../api/adminApi';
import '../../pages/student/StudentPages.css';

const Analytics = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const response = await getDashboardStats();
      setStats(response.data);
    } catch (error) {
      toast.error('Failed to fetch analytics data');
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ icon, title, value, subtitle, color }) => (
    <div className="stat-card" style={{ borderLeftColor: color }}>
      <div className="stat-icon" style={{ color }}>
        {icon}
      </div>
      <div className="stat-content">
        <h3>{value}</h3>
        <p className="stat-title">{title}</p>
        {subtitle && <p className="stat-subtitle">{subtitle}</p>}
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="page-container">
        <div className="loading">Loading analytics...</div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="page-container">
        <div className="error-message">Failed to load analytics data</div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div className="header-content">
          <h1><FaChartBar /> Analytics Dashboard</h1>
          <p>Platform performance and usage statistics</p>
        </div>
        <button className="btn-secondary">
          <FaDownload /> Export Report
        </button>
      </div>

      {/* User Statistics */}
      <div className="section">
        <h2>User Statistics</h2>
        <div className="stats-grid">
          <StatCard
            icon={<FaUsers />}
            title="Total Users"
            value={stats.users.total}
            subtitle="All registered users"
            color="#4CAF50"
          />
          <StatCard
            icon={<FaUsers />}
            title="Active Users"
            value={stats.users.active}
            subtitle="Currently active"
            color="#2196F3"
          />
          <StatCard
            icon={<FaUsers />}
            title="Students"
            value={stats.users.students}
            subtitle="Student accounts"
            color="#FF9800"
          />
          <StatCard
            icon={<FaUsers />}
            title="Instructors"
            value={stats.users.instructors}
            subtitle="Instructor accounts"
            color="#9C27B0"
          />
          <StatCard
            icon={<FaUsers />}
            title="Admins"
            value={stats.users.admins}
            subtitle="Admin accounts"
            color="#F44336"
          />
        </div>
      </div>

      {/* Content Statistics */}
      <div className="section">
        <h2>Content Statistics</h2>
        <div className="stats-grid">
          <StatCard
            icon={<FaBook />}
            title="Total Topics"
            value={stats.content.topics.total}
            subtitle="All topics"
            color="#4CAF50"
          />
          <StatCard
            icon={<FaBook />}
            title="Published Topics"
            value={stats.content.topics.published}
            subtitle="Live topics"
            color="#2196F3"
          />
          <StatCard
            icon={<FaBook />}
            title="Total Questions"
            value={stats.content.questions}
            subtitle="All questions"
            color="#FF9800"
          />
        </div>
      </div>

      {/* Activity Statistics */}
      <div className="section">
        <h2>Activity Statistics</h2>
        <div className="stats-grid">
          <StatCard
            icon={<FaTrophy />}
            title="Total Attempts"
            value={stats.activity.totalAttempts}
            subtitle="All quiz attempts"
            color="#4CAF50"
          />
          <StatCard
            icon={<FaUsers />}
            title="Recent Attempts"
            value={stats.activity.recentAttempts}
            subtitle="Last 30 days"
            color="#2196F3"
          />
          <StatCard
            icon={<FaUsers />}
            title="New Users"
            value={stats.activity.recentUsers}
            subtitle="Last 30 days"
            color="#FF9800"
          />
        </div>
      </div>

      {/* Detailed Analytics */}
      <div className="section">
        <h2>Detailed Analytics</h2>
        <div className="analytics-grid">
          <div className="analytics-card">
            <h3>User Growth</h3>
            <div className="chart-placeholder">
              <p>User registration trends over time</p>
              <div className="placeholder-chart">
                Chart will be implemented
              </div>
            </div>
          </div>

          <div className="analytics-card">
            <h3>Content Performance</h3>
            <div className="chart-placeholder">
              <p>Most attempted topics and questions</p>
              <div className="placeholder-chart">
                Chart will be implemented
              </div>
            </div>
          </div>

          <div className="analytics-card">
            <h3>Engagement Metrics</h3>
            <div className="chart-placeholder">
              <p>User activity and retention rates</p>
              <div className="placeholder-chart">
                Chart will be implemented
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="section">
        <h2>Quick Actions</h2>
        <div className="action-buttons">
          <button className="btn-primary">
            <FaDownload /> Export User Report
          </button>
          <button className="btn-primary">
            <FaDownload /> Export Content Report
          </button>
          <button className="btn-primary">
            <FaDownload /> Export Performance Report
          </button>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
