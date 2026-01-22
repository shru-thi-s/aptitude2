import { Navigate, useParams, useLocation } from 'react-router-dom';
import { hasCompletedLearning } from '../utils/learningStatus';

/**
 * LearningGuard Component
 * Protects MCQ Practice routes by ensuring learning is completed first
 * 
 * Features:
 * - Checks localStorage for learning completion status
 * - Handles direct URL access
 * - Handles page refresh
 * - Preserves navigation state when redirecting
 * 
 * Usage:
 * <Route 
 *   path="topic/:topicId/practice/:level" 
 *   element={
 *     <LearningGuard>
 *       <MCQPractice />
 *     </LearningGuard>
 *   } 
 * />
 */
const LearningGuard = ({ children }) => {
  const { topicId, level } = useParams();
  const location = useLocation();
  
  // Check if user came directly from learning page (via navigation state)
  const fromLearning = location.state?.fromLearning === true;
  
  // Check if learning was previously completed (persisted in localStorage)
  const hasLearned = hasCompletedLearning(topicId, level);
  
  // Allow access if either condition is met
  if (fromLearning || hasLearned) {
    return children;
  }
  
  // Redirect to learning page with preserved state
  return (
    <Navigate 
      to={`/student/topic/${topicId}/learn/${level}`}
      state={{ 
        topic: location.state?.topic,
        level,
        redirectedFrom: 'practice',
        message: 'Please complete the learning module first'
      }}
      replace
    />
  );
};

export default LearningGuard;
