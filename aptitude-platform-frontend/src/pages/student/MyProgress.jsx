import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import './StudentPages.css';

// Helper to get level badge styling
const getLevelClass = (level) => {
  switch (level?.toLowerCase()) {
    case 'basic': return 'level-basic';
    case 'intermediate': return 'level-intermediate';
    case 'hard': return 'level-hard';
    default: return 'level-basic';
  }
};

// Helper to get accuracy color
const getAccuracyColor = (accuracy) => {
  if (accuracy >= 70) return '#10b981';
  if (accuracy >= 40) return '#f59e0b';
  return '#ef4444';
};

const MyProgress = () => {
  const navigate = useNavigate();
  const [summary, setSummary] = useState(null);
  const [progress, setProgress] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProgressData = async () => {
      setLoading(true);
      setError(null);
      try {
        // Fetch both summary and detailed progress in parallel
        const [summaryRes, progressRes] = await Promise.all([
          api.get('/progress/summary'),
          api.get('/progress')
        ]);

        setSummary(summaryRes.data.data.summary);
        setProgress(progressRes.data.data.progress || []);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load progress data');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchProgressData();
  }, []);

  // Group progress by topic for display
  const topicProgress = progress.reduce((acc, item) => {
    const topicId = item.topicId?._id;
    if (!topicId) return acc;

    if (!acc[topicId]) {
      acc[topicId] = {
        topicId,
        topicName: item.topicId?.name || item.topicId?.title || 'Unknown Topic',
        icon: item.topicId?.icon || '📚',
        color: item.topicId?.color || '#667eea',
        levels: [],
        totalAttempts: 0,
        correctAttempts: 0
      };
    }

    acc[topicId].levels.push({
      level: item.difficultyLevel,
      accuracy: item.accuracy || 0,
      attempts: item.totalAttempts || 0,
      correct: item.correctAttempts || 0,
      isCompleted: item.isCompleted
    });

    acc[topicId].totalAttempts += item.totalAttempts || 0;
    acc[topicId].correctAttempts += item.correctAttempts || 0;

    return acc;
  }, {});

  const topicList = Object.values(topicProgress);

  if (loading) {
    return (
      <div className="page-container">
        <div className="page-header">
          <h1>My Progress</h1>
          <p>Track your learning journey</p>
        </div>
        <div className="loading-state">
          <div className="loading-spinner"></div>
          <p>Loading your progress...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-container">
        <div className="page-header">
          <h1>My Progress</h1>
          <p>Track your learning journey</p>
        </div>
        <div className="error-state">
          <div className="error-icon">⚠️</div>
          <h3>Error Loading Progress</h3>
          <p>{error}</p>
          <button className="action-btn primary" onClick={() => window.location.reload()}>
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const hasProgress = summary && summary.totalAttempts > 0;

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>My Progress</h1>
        <p>Track your learning journey</p>
      </div>

      {/* Overview Stats */}
      <div className="progress-overview">
        <div className="progress-card">
          <h3>Overall Accuracy</h3>
          <div className="progress-circle" style={{ 
            background: hasProgress 
              ? `conic-gradient(${getAccuracyColor(summary?.overallAccuracy || 0)} ${(summary?.overallAccuracy || 0) * 3.6}deg, #f1f5f9 0deg)`
              : '#f1f5f9'
          }}>
            <span className="progress-value">{summary?.overallAccuracy || 0}%</span>
          </div>
        </div>
        <div className="progress-card">
          <h3>Questions Completed</h3>
          <div className="progress-number">{summary?.totalAttempts || 0}</div>
          <p className="progress-subtitle">
            {summary?.correctAttempts || 0} correct
          </p>
        </div>
        <div className="progress-card">
          <h3>Topics Practiced</h3>
          <div className="progress-number">
            {summary?.completedTopics || 0} / {summary?.totalTopics || 0}
          </div>
          <p className="progress-subtitle">completed</p>
        </div>
      </div>

      {!hasProgress ? (
        <div className="empty-state">
          <div className="empty-icon">📊</div>
          <h3>No Progress Yet</h3>
          <p>Start practicing to see your detailed progress!</p>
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
          {/* Strength & Improvement Areas */}
          {(summary?.strengthAreas?.length > 0 || summary?.improvementAreas?.length > 0) && (
            <div className="progress-insights">
              {summary?.strengthAreas?.length > 0 && (
                <div className="insight-card strength">
                  <h3>💪 Your Strengths</h3>
                  <div className="insight-list">
                    {summary.strengthAreas.map((area, idx) => (
                      <div key={idx} className="insight-item">
                        <span className="insight-topic">{area.topic}</span>
                        <span className="insight-accuracy" style={{ color: '#10b981' }}>
                          {area.accuracy}%
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {summary?.improvementAreas?.length > 0 && (
                <div className="insight-card improvement">
                  <h3>📈 Needs Improvement</h3>
                  <div className="insight-list">
                    {summary.improvementAreas.map((area, idx) => (
                      <div key={idx} className="insight-item">
                        <span className="insight-topic">{area.topic}</span>
                        <span className="insight-accuracy" style={{ color: '#f59e0b' }}>
                          {area.accuracy}%
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Topic-wise Progress */}
          <div className="section">
            <h2>Topic-wise Progress</h2>
            <div className="topic-progress-list">
              {topicList.length === 0 ? (
                <p className="no-data-text">No topic data available</p>
              ) : (
                topicList.map((topic) => {
                  const topicAccuracy = topic.totalAttempts > 0
                    ? Math.round((topic.correctAttempts / topic.totalAttempts) * 100)
                    : 0;

                  return (
                    <div key={topic.topicId} className="topic-progress-card">
                      <div className="topic-progress-header">
                        <div className="topic-info">
                          <h4>{topic.topicName}</h4>
                          <span className="domain-tag">{topic.domain}</span>
                        </div>
                        <div className="topic-accuracy">
                          <span style={{ color: getAccuracyColor(topicAccuracy) }}>
                            {topicAccuracy}%
                          </span>
                        </div>
                      </div>

                      <div className="topic-progress-bar-wrapper">
                        <div className="progress-bar-container">
                          <div 
                            className="progress-bar" 
                            style={{ 
                              width: `${topicAccuracy}%`,
                              backgroundColor: getAccuracyColor(topicAccuracy)
                            }}
                          ></div>
                        </div>
                      </div>

                      <div className="topic-levels">
                        {topic.levels.map((lvl, idx) => (
                          <div key={idx} className="level-progress-item">
                            <span className={`level-badge ${getLevelClass(lvl.level)}`}>
                              {lvl.level?.charAt(0).toUpperCase() + lvl.level?.slice(1) || 'Basic'}
                            </span>
                            <span className="level-stats">
                              {lvl.correct}/{lvl.attempts} ({lvl.accuracy}%)
                            </span>
                            {lvl.isCompleted && <span className="completed-badge">✓</span>}
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default MyProgress;
