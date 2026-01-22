import { useState, useEffect } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { getQuestions, submitAttempt, getAttemptSummary } from '../../api/topics';
import './StudentPages.css';

const MCQPractice = () => {
  const { topicId, level } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const topic = location.state?.topic;

  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [showSummary, setShowSummary] = useState(false);
  const [summary, setSummary] = useState(null);

  // Fetch questions on mount (learning guard already verified access)
  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const response = await getQuestions(topicId, level);
        setQuestions(response.data || []);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load questions');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchQuestions();
  }, [topicId, level]);

  const currentQuestion = questions[currentIndex];

  const handleOptionSelect = (option) => {
    if (!isSubmitted) {
      setSelectedOption(option);
    }
  };

  const handleSubmit = async () => {
    if (!selectedOption || submitting) return;

    setSubmitting(true);
    try {
      const response = await submitAttempt(currentQuestion._id, selectedOption);
      setResult(response.data);
      setIsSubmitted(true);
    } catch (err) {
      // Handle already attempted
      if (err.response?.data?.message?.includes('already attempted')) {
        setResult(err.response.data.data);
        setIsSubmitted(true);
      } else {
        setError('Failed to submit answer');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setSelectedOption(null);
      setIsSubmitted(false);
      setResult(null);
    } else {
      // All questions done - show summary
      fetchSummary();
    }
  };

  const fetchSummary = async () => {
    try {
      const response = await getAttemptSummary(topicId, level);
      setSummary(response.data);
      setShowSummary(true);
    } catch (err) {
      console.error('Failed to fetch summary:', err);
      setShowSummary(true);
      setSummary({ totalAttempted: questions.length, correctAnswers: 0, accuracy: 0 });
    }
  };

  const handleBackToTopics = () => {
    navigate('/student/aptitude-types');
  };

  const handleTryNextLevel = () => {
    const levels = ['basic', 'intermediate', 'advanced'];
    const currentLevelIndex = levels.indexOf(level);
    if (currentLevelIndex < levels.length - 1) {
      const nextLevel = levels[currentLevelIndex + 1];
      navigate(`/student/topic/${topicId}/learn/${nextLevel}`, {
        state: { topic, level: nextLevel }
      });
    } else {
      navigate('/student/aptitude-types');
    }
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Loading questions...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-container">
        <div className="error-state">
          <div className="error-icon">⚠️</div>
          <h3>Unable to Load Questions</h3>
          <p>{error}</p>
          <div className="error-actions">
            <button className="action-btn primary" onClick={() => window.location.reload()}>
              Try Again
            </button>
            <button className="action-btn secondary" onClick={handleBackToTopics}>
              Back to Topics
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="page-container">
        <div className="empty-state">
          <div className="empty-icon">📝</div>
          <h3>No Questions Available</h3>
          <p>Questions for this level are coming soon. Try another level!</p>
          <button className="action-btn primary" onClick={handleBackToTopics} style={{ marginTop: '16px' }}>
            Browse Other Topics
          </button>
        </div>
      </div>
    );
  }

  // Summary Screen
  if (showSummary) {
    const accuracyColor = summary?.accuracy >= 70 ? '#22c55e' : 
                          summary?.accuracy >= 40 ? '#f59e0b' : '#ef4444';
    return (
      <div className="page-container">
        <div className="summary-container">
          <div className="summary-header">
            <span className="summary-icon">🎯</span>
            <h1>Practice Complete!</h1>
            <p>{topic?.name} - {level?.charAt(0).toUpperCase() + level?.slice(1)} Level</p>
          </div>

          <div className="summary-stats">
            <div className="summary-stat">
              <span className="stat-number">{summary?.totalAttempted || 0}</span>
              <span className="stat-label">Questions Attempted</span>
            </div>
            <div className="summary-stat">
              <span className="stat-number" style={{ color: '#22c55e' }}>
                {summary?.correctAnswers || 0}
              </span>
              <span className="stat-label">Correct Answers</span>
            </div>
            <div className="summary-stat">
              <span className="stat-number" style={{ color: accuracyColor }}>
                {summary?.accuracy || 0}%
              </span>
              <span className="stat-label">Accuracy</span>
            </div>
          </div>

          <div className="summary-message">
            {summary?.accuracy >= 70 ? (
              <p>🌟 Excellent work! You've mastered this level.</p>
            ) : summary?.accuracy >= 40 ? (
              <p>👍 Good effort! Review the concepts and try again.</p>
            ) : (
              <p>📚 Keep practicing! Revisit the learning material.</p>
            )}
          </div>

          <div className="summary-actions">
            <button className="action-btn secondary" onClick={handleBackToTopics}>
              Back to Topics
            </button>
            {level !== 'advanced' && summary?.accuracy >= 60 && (
              <button className="action-btn primary" onClick={handleTryNextLevel}>
                Try Next Level →
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // MCQ Screen
  const levelColors = {
    basic: '#22c55e',
    intermediate: '#f59e0b',
    advanced: '#ef4444'
  };

  return (
    <div className="page-container mcq-page">
      {/* Progress Header */}
      <div className="mcq-header">
        <div className="mcq-info">
          <span className="topic-badge" style={{ backgroundColor: topic?.color || '#3b82f6' }}>
            {topic?.icon} {topic?.name}
          </span>
          <span className="level-badge" style={{ backgroundColor: levelColors[level] }}>
            {level?.charAt(0).toUpperCase() + level?.slice(1)}
          </span>
        </div>
        <div className="mcq-progress">
          <span>Question {currentIndex + 1} of {questions.length}</span>
          <div className="progress-bar">
            <div 
              className="progress-fill"
              style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Question Card */}
      <div className="question-card">
        <h2 className="question-text">{currentQuestion?.questionText}</h2>

        <div className="options-list">
          {['A', 'B', 'C', 'D'].map((optionKey) => {
            const isSelected = selectedOption === optionKey;
            const isCorrect = result?.correctOption === optionKey;
            const isWrong = isSubmitted && isSelected && !result?.isCorrect;

            let optionClass = 'option-item';
            if (isSubmitted) {
              if (isCorrect) optionClass += ' correct';
              else if (isWrong) optionClass += ' wrong';
            } else if (isSelected) {
              optionClass += ' selected';
            }

            return (
              <div
                key={optionKey}
                className={optionClass}
                onClick={() => handleOptionSelect(optionKey)}
              >
                <span className="option-key">{optionKey}</span>
                <span className="option-text">{currentQuestion?.options?.[optionKey]}</span>
                {isSubmitted && isCorrect && <span className="option-icon">✓</span>}
                {isSubmitted && isWrong && <span className="option-icon">✗</span>}
              </div>
            );
          })}
        </div>

        {/* Explanation (shown after submit) */}
        {isSubmitted && result && (
          <div className={`explanation-box ${result.isCorrect ? 'correct' : 'incorrect'}`}>
            <div className="explanation-header">
              {result.isCorrect ? (
                <span className="result-badge correct">✓ Correct!</span>
              ) : (
                <span className="result-badge incorrect">✗ Incorrect</span>
              )}
            </div>
            <div className="explanation-content">
              <p><strong>Explanation:</strong> {result.explanation}</p>
              {result.computationSteps?.length > 0 && (
                <div className="computation-steps">
                  <p><strong>Solution Steps:</strong></p>
                  <ol>
                    {result.computationSteps.map((step, index) => (
                      <li key={index}>
                        <span>{step.description}</span>
                        {step.calculation && (
                          <code>{step.calculation}</code>
                        )}
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="mcq-actions">
        {!isSubmitted ? (
          <button
            className="action-btn primary"
            onClick={handleSubmit}
            disabled={!selectedOption || submitting}
          >
            {submitting ? 'Submitting...' : 'Submit Answer'}
          </button>
        ) : (
          <button className="action-btn primary" onClick={handleNext}>
            {currentIndex < questions.length - 1 ? 'Next Question →' : 'View Summary'}
          </button>
        )}
      </div>
    </div>
  );
};

export default MCQPractice;
