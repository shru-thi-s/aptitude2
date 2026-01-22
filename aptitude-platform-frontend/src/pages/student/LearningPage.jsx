import { useState, useEffect } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { getLearningContent } from '../../api/topics';
import { markLearningCompleted, hasCompletedLearning } from '../../utils/learningStatus';
import './StudentPages.css';

const LearningPage = () => {
  const { topicId, level } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const topic = location.state?.topic;
  const redirectMessage = location.state?.message;
  const redirectedFrom = location.state?.redirectedFrom;

  const [content, setContent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [hasRead, setHasRead] = useState(false);
  const [showRedirectNotice, setShowRedirectNotice] = useState(!!redirectedFrom);

  useEffect(() => {
    // Check if already completed learning for this topic/level
    if (hasCompletedLearning(topicId, level)) {
      setHasRead(true);
    }

    const fetchContent = async () => {
      try {
        const response = await getLearningContent(topicId, level);
        setContent(response.data);
        // Mark as read after 3 seconds (simulating reading time)
        // Only if not already completed
        if (!hasCompletedLearning(topicId, level)) {
          setTimeout(() => setHasRead(true), 3000);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load learning content');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchContent();

    // Auto-dismiss redirect notice after 5 seconds
    if (showRedirectNotice) {
      const timer = setTimeout(() => setShowRedirectNotice(false), 5000);
      return () => clearTimeout(timer);
    }
  }, [topicId, level, showRedirectNotice]);

  const handleStartPractice = () => {
    // Mark learning as complete in localStorage (persistent)
    markLearningCompleted(topicId, level);
    
    navigate(`/student/topic/${topicId}/practice/${level}`, {
      state: { topic, level, fromLearning: true }
    });
  };

  const handleBack = () => {
    navigate(`/student/topic/${topicId}/select-level`, { state: { topic } });
  };

  const dismissNotice = () => {
    setShowRedirectNotice(false);
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Loading learning content...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-container">
        <div className="error-state">
          <span className="error-icon">⚠️</span>
          <h3>Content Not Available</h3>
          <p>{error}</p>
          <button className="action-btn primary" onClick={handleBack}>
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const levelColors = {
    basic: '#22c55e',
    intermediate: '#f59e0b',
    advanced: '#ef4444'
  };

  return (
    <div className="page-container learning-page">
      {/* Redirect Notice */}
      {showRedirectNotice && redirectMessage && (
        <div className="redirect-notice">
          <span className="notice-icon">ℹ️</span>
          <span>{redirectMessage}</span>
          <button className="notice-dismiss" onClick={dismissNotice}>×</button>
        </div>
      )}

      <div className="page-header">
        <button className="back-btn" onClick={handleBack}>
          ← Back to Levels
        </button>
        <div className="learning-header">
          <span className="topic-badge" style={{ backgroundColor: topic?.color || '#3b82f6' }}>
            {topic?.icon} {topic?.name || 'Topic'}
          </span>
          <span className="level-badge" style={{ backgroundColor: levelColors[level] }}>
            {level?.charAt(0).toUpperCase() + level?.slice(1)} Level
          </span>
        </div>
        <h1>📖 Learn Before Practice</h1>
      </div>

      <div className="learning-content">
        {/* Concept Explanation */}
        <section className="learning-section concept-section">
          <div className="section-header">
            <span className="section-icon">💡</span>
            <h2>Concept</h2>
          </div>
          <div className="section-body">
            <p>{content?.conceptExplanation}</p>
          </div>
        </section>

        {/* Formulas */}
        <section className="learning-section formulas-section">
          <div className="section-header">
            <span className="section-icon">📐</span>
            <h2>Key Formulas</h2>
          </div>
          <div className="section-body">
            <ul className="formula-list">
              {content?.formulas?.map((formula, index) => (
                <li key={index} className="formula-item">
                  <code>{formula}</code>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Shortcuts */}
        <section className="learning-section shortcuts-section">
          <div className="section-header">
            <span className="section-icon">⚡</span>
            <h2>Quick Shortcuts</h2>
          </div>
          <div className="section-body">
            <ul className="shortcut-list">
              {content?.shortcuts?.map((shortcut, index) => (
                <li key={index} className="shortcut-item">
                  <span className="shortcut-number">{index + 1}</span>
                  <span>{shortcut}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Worked Example */}
        <section className="learning-section example-section">
          <div className="section-header">
            <span className="section-icon">✏️</span>
            <h2>Worked Example</h2>
          </div>
          <div className="section-body">
            <pre className="worked-example">{content?.workedExample}</pre>
          </div>
        </section>
      </div>

      {/* Start Practice Button */}
      <div className="learning-footer">
        {!hasRead ? (
          <div className="reading-notice">
            <div className="spinner small"></div>
            <span>Please read the content above... Practice will unlock shortly.</span>
          </div>
        ) : (
          <button 
            className="start-practice-btn"
            onClick={handleStartPractice}
          >
            ✅ I've Read This — Start Practice →
          </button>
        )}
      </div>
    </div>
  );
};

export default LearningPage;
