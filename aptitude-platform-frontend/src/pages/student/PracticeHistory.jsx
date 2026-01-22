import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import './StudentPages.css';

// Helper function to format date
const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

// Helper function to get level badge class
const getLevelClass = (level) => {
  switch (level?.toLowerCase()) {
    case 'basic': return 'level-basic';
    case 'intermediate': return 'level-intermediate';
    case 'hard': return 'level-hard';
    default: return 'level-basic';
  }
};

const PracticeHistory = () => {
  const navigate = useNavigate();
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });
  const [filters, setFilters] = useState({ topicId: '', level: '' });
  const [topics, setTopics] = useState([]);

  // Fetch topics for filter dropdown
  useEffect(() => {
    const fetchTopics = async () => {
      try {
        const response = await api.get('/topics');
        setTopics(response.data.data || []);
      } catch (err) {
        console.error('Failed to fetch topics:', err);
      }
    };
    fetchTopics();
  }, []);

  // Fetch attempts
  useEffect(() => {
    const fetchAttempts = async () => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        params.append('page', pagination.page);
        params.append('limit', 20);
        if (filters.topicId) params.append('topicId', filters.topicId);
        if (filters.level) params.append('level', filters.level);

        const response = await api.get(`/attempts?${params.toString()}`);
        const data = response.data.data;
        setAttempts(data.attempts || []);
        setPagination(prev => ({
          ...prev,
          pages: data.pagination?.pages || 1,
          total: data.pagination?.total || 0
        }));
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load practice history');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAttempts();
  }, [pagination.page, filters]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPagination(prev => ({ ...prev, page: 1 })); // Reset to first page on filter change
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= pagination.pages) {
      setPagination(prev => ({ ...prev, page: newPage }));
    }
  };

  // Group attempts by topic and date for summary
  const groupedAttempts = attempts.reduce((acc, attempt) => {
    const topicName = attempt.topicId?.name || 'Unknown Topic';
    const dateKey = new Date(attempt.attemptedAt).toLocaleDateString();
    const key = `${topicName}-${attempt.level}-${dateKey}`;
    
    if (!acc[key]) {
      acc[key] = {
        topicName,
        level: attempt.level,
        date: attempt.attemptedAt,
        total: 0,
        correct: 0,
        attempts: []
      };
    }
    acc[key].total++;
    if (attempt.isCorrect) acc[key].correct++;
    acc[key].attempts.push(attempt);
    return acc;
  }, {});

  const groupedList = Object.values(groupedAttempts).sort(
    (a, b) => new Date(b.date) - new Date(a.date)
  );

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Practice History</h1>
        <p>Review your past practice sessions ({pagination.total} attempts)</p>
      </div>

      <div className="history-filters">
        <select 
          className="filter-select"
          value={filters.topicId}
          onChange={(e) => handleFilterChange('topicId', e.target.value)}
        >
          <option value="">All Topics</option>
          {topics.map(topic => (
            <option key={topic._id} value={topic._id}>{topic.name}</option>
          ))}
        </select>
        <select 
          className="filter-select"
          value={filters.level}
          onChange={(e) => handleFilterChange('level', e.target.value)}
        >
          <option value="">All Levels</option>
          <option value="basic">Basic</option>
          <option value="intermediate">Intermediate</option>
          <option value="hard">Hard</option>
        </select>
      </div>

      {loading ? (
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Loading your practice history...</p>
        </div>
      ) : error ? (
        <div className="error-state">
          <div className="error-icon">⚠️</div>
          <h3>Error Loading History</h3>
          <p>{error}</p>
          <button className="action-btn primary" onClick={() => window.location.reload()}>
            Try Again
          </button>
        </div>
      ) : groupedList.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📋</div>
          <h3>No Practice History Yet</h3>
          <p>Complete some practice sessions to see them here.</p>
          <button 
            className="action-btn primary" 
            style={{ marginTop: '16px' }}
            onClick={() => navigate('/student/aptitude-types')}
          >
            Start Practicing
          </button>
        </div>
      ) : (
        <>
          <div className="history-list">
            {groupedList.map((group, index) => (
              <div key={index} className="history-card">
                <div className="history-card-header">
                  <div className="history-topic">
                    <h3>{group.topicName}</h3>
                    <span className={`level-badge ${getLevelClass(group.level)}`}>
                      {group.level?.charAt(0).toUpperCase() + group.level?.slice(1) || 'Basic'}
                    </span>
                  </div>
                  <div className="history-date">
                    {formatDate(group.date)}
                  </div>
                </div>
                <div className="history-card-body">
                  <div className="history-score">
                    <span className="score-value">{group.correct}/{group.total}</span>
                    <span className="score-label">Correct</span>
                  </div>
                  <div className="history-accuracy">
                    <div className="accuracy-bar">
                      <div 
                        className="accuracy-fill" 
                        style={{ 
                          width: `${Math.round((group.correct / group.total) * 100)}%`,
                          backgroundColor: group.correct / group.total >= 0.7 ? '#10b981' : 
                                          group.correct / group.total >= 0.4 ? '#f59e0b' : '#ef4444'
                        }}
                      ></div>
                    </div>
                    <span className="accuracy-percent">
                      {Math.round((group.correct / group.total) * 100)}%
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {pagination.pages > 1 && (
            <div className="pagination">
              <button 
                className="pagination-btn"
                disabled={pagination.page === 1}
                onClick={() => handlePageChange(pagination.page - 1)}
              >
                ← Previous
              </button>
              <span className="pagination-info">
                Page {pagination.page} of {pagination.pages}
              </span>
              <button 
                className="pagination-btn"
                disabled={pagination.page === pagination.pages}
                onClick={() => handlePageChange(pagination.page + 1)}
              >
                Next →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default PracticeHistory;
