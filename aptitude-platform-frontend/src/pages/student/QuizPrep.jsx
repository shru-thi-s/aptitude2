import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getTopics } from '../../api/topics';
import './StudentPages.css';

const QuizPrep = () => {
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

  const handleStartTopic = (topic) => {
    navigate(`/student/topic/${topic._id}/select-level`, {
      state: { topic }
    });
  };

  const handleViewProgress = () => {
    navigate('/student/progress');
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Loading quiz preparation topics...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-container">
        <div className="error-state">
          <span className="error-icon">⚠️</span>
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
        <button
          className="back-btn"
          onClick={() => navigate('/student/dashboard')}
        >
          ← Back to Dashboard
        </button>
        <h1>📚 Quiz Preparation</h1>
        <p>Focus on these key topics to ace your upcoming quiz</p>
      </div>

      <div className="quiz-topics-grid">
        {topics.map((topic) => (
          <div key={topic._id} className="quiz-topic-card">
            <div className="topic-icon" style={{ color: topic.color }}>
              {topic.icon}
            </div>
            <h3>{topic.name}</h3>
            <p>{topic.description}</p>
            <div className="topic-actions">
              <button
                className="action-btn primary"
                onClick={() => handleStartTopic(topic)}
              >
                Start Learning →
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="quiz-tips">
        <h4>💡 Quiz Preparation Tips</h4>
        <ul>
          <li>Start with basic level questions to build confidence</li>
          <li>Read the learning content carefully before attempting MCQs</li>
          <li>Practice regularly to improve your speed and accuracy</li>
          <li>Review your progress to identify weak areas</li>
          <li>Take breaks to avoid mental fatigue</li>
        </ul>
      </div>

      <div className="section">
        <h2>Track Your Progress</h2>
        <p>Monitor your preparation and see how you're improving</p>
        <button
          className="action-btn secondary"
          onClick={handleViewProgress}
        >
          View My Progress
        </button>
      </div>
    </div>
  );
};

export default QuizPrep;
