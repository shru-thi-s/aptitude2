import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getTopics } from '../../api/topics';
import './StudentPages.css';

const AptitudeTypes = () => {
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchTopics = async () => {
      try {
        const response = await getTopics();
        setTopics(response.data || []);
      } catch (err) {
        setError('Failed to load topics');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchTopics();
  }, []);

  const handleSelectTopic = (topic) => {
    // Navigate to level selector with topic info
    navigate(`/student/topic/${topic._id}/select-level`, { 
      state: { topic } 
    });
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Loading topics...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-container">
        <div className="page-header">
          <h1>Aptitude Types</h1>
          <p>Choose a topic to start learning and practicing</p>
        </div>
        <div className="error-state">
          <div className="error-icon">⚠️</div>
          <h3>Unable to Load Topics</h3>
          <p>{error}</p>
          <button 
            className="action-btn primary" 
            onClick={() => window.location.reload()}
            style={{ marginTop: '16px' }}
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Aptitude Types</h1>
        <p>Choose a topic to start learning and practicing</p>
      </div>

      {topics.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📚</div>
          <h3>No Topics Available</h3>
          <p>Topics will appear here once they are added by instructors.</p>
        </div>
      ) : (
        <div className="aptitude-grid">
          {topics.map((topic) => (
            <div 
              key={topic._id} 
              className="aptitude-card"
              onClick={() => handleSelectTopic(topic)}
              style={{ cursor: 'pointer' }}
            >
              <div className="aptitude-icon" style={{ color: topic.color }}>
                {topic.icon}
              </div>
              <h3>{topic.name}</h3>
              <p>{topic.description}</p>
              <div className="aptitude-footer">
                <span className="question-count">3 levels available</span>
                <button 
                  className="start-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSelectTopic(topic);
                  }}
                >
                  Start →
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AptitudeTypes;
