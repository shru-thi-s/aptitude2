import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';
import './StudentPages.css';

const StudentDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await api.get('/progress/summary');
        setStats(response.data.data.summary);
      } catch (err) {
        // Gracefully handle - show zeros if API fails
        console.error('Failed to load stats:', err);
        setStats(null);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const handleStartPractice = () => {
    navigate('/student/aptitude-types');
  };

  const handleViewProgress = () => {
    navigate('/student/progress');
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Welcome back, {user?.name?.split(' ')[0] || 'Student'}!</h1>
        <p>Here's your learning overview</p>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">📝</div>
          <div className="stat-content">
            <h3>{loading ? '—' : (stats?.totalAttempts || 0)}</h3>
            <p>Questions Attempted</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">✅</div>
          <div className="stat-content">
            <h3>{loading ? '—' : `${stats?.overallAccuracy || 0}%`}</h3>
            <p>Accuracy Rate</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📚</div>
          <div className="stat-content">
            <h3>{loading ? '—' : (stats?.totalTopics || 0)}</h3>
            <p>Topics Practiced</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🏆</div>
          <div className="stat-content">
            <h3>{loading ? '—' : (stats?.completedTopics || 0)}</h3>
            <p>Topics Completed</p>
          </div>
        </div>
      </div>

      <div className="section">
        <h2>Quick Actions</h2>
        <div className="quick-actions">
          <button className="action-btn primary" onClick={handleStartPractice}>
            📚 Start Practice
          </button>
          <button className="action-btn secondary" onClick={handleViewProgress}>
            📈 View Progress
          </button>
        </div>
      </div>

      {stats && (stats?.strengthAreas?.length > 0 || stats?.improvementAreas?.length > 0) && (
        <div className="section">
          <h2>Performance Insights</h2>
          <div className="insights-grid">
            {stats?.strengthAreas?.length > 0 && (
              <div className="insight-box strength">
                <h4>💪 Your Strengths</h4>
                <ul>
                  {stats.strengthAreas.slice(0, 3).map((area, idx) => (
                    <li key={idx}>{area.topic} ({area.accuracy}%)</li>
                  ))}
                </ul>
              </div>
            )}
            {stats?.improvementAreas?.length > 0 && (
              <div className="insight-box improvement">
                <h4>📈 Needs Practice</h4>
                <ul>
                  {stats.improvementAreas.slice(0, 3).map((area, idx) => (
                    <li key={idx}>{area.topic} ({area.accuracy}%)</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}

      {!loading && (!stats || stats.totalAttempts === 0) && (
        <div className="section">
          <div className="empty-state">
            <div className="empty-icon">🚀</div>
            <h3>Ready to Begin?</h3>
            <p>Start your first practice session to track your progress!</p>
            <button className="action-btn primary" onClick={handleStartPractice} style={{ marginTop: '16px' }}>
              Get Started
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentDashboard;
