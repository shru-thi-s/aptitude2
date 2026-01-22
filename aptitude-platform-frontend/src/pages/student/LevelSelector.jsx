import { useNavigate, useParams, useLocation } from 'react-router-dom';
import './StudentPages.css';

const LevelSelector = () => {
  const { topicId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const topic = location.state?.topic;

  const levels = [
    {
      id: 'basic',
      name: 'Basic',
      icon: '🌱',
      description: 'Foundation concepts and simple problems',
      color: '#22c55e'
    },
    {
      id: 'intermediate',
      name: 'Intermediate',
      icon: '🌿',
      description: 'Application-based and multi-step problems',
      color: '#f59e0b'
    },
    {
      id: 'advanced',
      name: 'Advanced',
      icon: '🌳',
      description: 'Complex problems for competitive exams',
      color: '#ef4444'
    }
  ];

  const handleSelectLevel = (level) => {
    // Navigate to learning page - MUST learn before practice
    navigate(`/student/topic/${topicId}/learn/${level}`, {
      state: { topic, level }
    });
  };

  if (!topic) {
    return (
      <div className="page-container">
        <div className="error-state">
          <span className="error-icon">⚠️</span>
          <h3>Topic Not Found</h3>
          <p>Please select a topic from the Aptitude Types page.</p>
          <button 
            className="action-btn primary"
            onClick={() => navigate('/student/aptitude-types')}
          >
            Go to Topics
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
          onClick={() => navigate('/student/aptitude-types')}
        >
          ← Back to Topics
        </button>
        <div className="topic-title">
          <span className="topic-icon" style={{ color: topic.color }}>{topic.icon}</span>
          <h1>{topic.name}</h1>
        </div>
        <p>Select your difficulty level to start learning</p>
      </div>

      <div className="levels-grid">
        {levels.map((level) => (
          <div 
            key={level.id} 
            className="level-card"
            onClick={() => handleSelectLevel(level.id)}
          >
            <div className="level-icon" style={{ backgroundColor: `${level.color}20` }}>
              <span>{level.icon}</span>
            </div>
            <div className="level-content">
              <h3 style={{ color: level.color }}>{level.name}</h3>
              <p>{level.description}</p>
            </div>
            <div className="level-arrow">→</div>
          </div>
        ))}
      </div>

      <div className="level-info">
        <div className="info-icon">💡</div>
        <p>Each level includes learning material followed by practice questions. You must complete the learning section before attempting MCQs.</p>
      </div>
    </div>
  );
};

export default LevelSelector;
