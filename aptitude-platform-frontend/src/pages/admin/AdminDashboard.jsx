import React, { useState, useEffect } from 'react';
import { FaUsers, FaBook, FaTrophy, FaChartLine, FaPlus, FaEye, FaCog, FaSignOutAlt } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell, LineChart, Line, ResponsiveContainer } from 'recharts';
import { getDashboardStats } from '../../api/adminApi';
import '../../pages/student/StudentPages.css';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const { logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchStats();
  }, []);

  const handleLogout = () => {
    logout();
    localStorage.removeItem('adminToken');
    navigate('/');
  };

  const fetchStats = async () => {
    try {
      setLoading(true);
      const response = await getDashboardStats();
      setStats(response.data);
    } catch (error) {
      toast.error('Failed to fetch dashboard data');
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ icon, title, value, subtitle, color, trend }) => (
    <div className="stat-card" style={{ borderLeftColor: color }}>
      <div className="stat-icon" style={{ color }}>
        {icon}
      </div>
      <div className="stat-content">
        <h3>{value}</h3>
        <p className="stat-title">{title}</p>
        {subtitle && <p className="stat-subtitle">{subtitle}</p>}
        {trend && <p className="stat-trend" style={{ color: trend > 0 ? '#4CAF50' : '#F44336' }}>
          {trend > 0 ? '+' : ''}{trend}% from last month
        </p>}
      </div>
    </div>
  );



  if (loading) {
    return (
      <div className="page-container">
        <div className="loading">Loading dashboard...</div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="page-container">
        <div className="error-message">Failed to load dashboard data</div>
      </div>
    );
  }

  // Prepare data for charts
  const userData = [
    { name: 'Students', value: stats.users.students, color: '#4CAF50' },
    { name: 'Admins', value: stats.users.admins, color: '#2196F3' },
  ];

  const activityData = [
    { name: 'Jan', users: 120, attempts: 450 },
    { name: 'Feb', users: 150, attempts: 520 },
    { name: 'Mar', users: 180, attempts: 600 },
    { name: 'Apr', users: 200, attempts: 700 },
    { name: 'May', users: 220, attempts: 800 },
    { name: 'Jun', users: stats.users.active, attempts: stats.activity.totalAttempts },
  ];

  return (
    <div className="page-container">
      <div className="page-header">
        <div className="header-content">
          <h1><FaChartLine /> Admin Dashboard</h1>
          <p>Welcome back! Here's what's happening with your platform.</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button className="btn-secondary" onClick={fetchStats}>
            <FaCog /> Refresh Data
          </button>
          <button className="btn-danger" onClick={handleLogout} style={{ background: '#dc3545', color: 'white', border: 'none', padding: '0.5rem 1rem', borderRadius: '4px', cursor: 'pointer' }}>
            <FaSignOutAlt /> Logout
          </button>
        </div>
      </div>

      {/* Key Statistics */}
      <div className="section">
        <h2>Platform Overview</h2>
        <div className="stats-grid">
          <StatCard
            icon={<FaUsers />}
            title="Total Users"
            value={stats.users.total}
            subtitle="All registered users"
            color="#4CAF50"
            trend={12}
          />
          <StatCard
            icon={<FaUsers />}
            title="Active Users"
            value={stats.users.active}
            subtitle="Currently active"
            color="#2196F3"
            trend={8}
          />
          <StatCard
            icon={<FaBook />}
            title="Total Topics"
            value={stats.content.topics.total}
            subtitle="All topics"
            color="#FF9800"
            trend={5}
          />
          <StatCard
            icon={<FaTrophy />}
            title="Total Attempts"
            value={stats.activity.totalAttempts}
            subtitle="All quiz attempts"
            color="#9C27B0"
            trend={15}
          />
        </div>
      </div>

      {/* Charts and Visualizations */}
      <div className="section">
        <h2>Data Visualizations</h2>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2rem' }}>
          {/* User Distribution Pie Chart */}
          <div style={{ background: '#fff', padding: '1.5rem', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
            <h3 style={{ marginBottom: '1rem', color: '#333' }}>User Distribution</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={userData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {userData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Activity Bar Chart */}
          <div style={{ background: '#fff', padding: '1.5rem', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
            <h3 style={{ marginBottom: '1rem', color: '#333' }}>Monthly Activity</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={activityData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="users" fill="#4CAF50" name="Active Users" />
                <Bar dataKey="attempts" fill="#2196F3" name="Quiz Attempts" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Trend Line Chart */}
        <div style={{ background: '#fff', padding: '1.5rem', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
          <h3 style={{ marginBottom: '1rem', color: '#333' }}>User Growth Trend</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={activityData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="users" stroke="#4CAF50" strokeWidth={3} name="Active Users" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Major Feature: Question Management */}
      <div className="section">
        <h2>Question Management</h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <button
            className="btn-primary"
            style={{ fontSize: '1.2rem', padding: '1rem 2rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
            onClick={() => window.location.href = '/admin/questions'}
          >
            <FaPlus /> Create or Edit Questions
          </button>
          <span style={{ fontSize: '1rem', color: '#555' }}>
            Add new questions or edit existing ones for any topic. All changes are instantly available to students.
          </span>
        </div>
      </div>


    </div>
  );
};

export default AdminDashboard;
