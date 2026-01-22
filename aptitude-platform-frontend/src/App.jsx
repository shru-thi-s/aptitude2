import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import LearningGuard from './components/LearningGuard';

import Login from './pages/Login';
import Register from './pages/Register';
import Unauthorized from './pages/Unauthorized';
import StudentLayout from './layouts/StudentLayout';
import StudentDashboard from './pages/student/StudentDashboard';
import AptitudeTypes from './pages/student/AptitudeTypes';
import QuizPrep from './pages/student/QuizPrep';
import LevelSelector from './pages/student/LevelSelector';
import LearningPage from './pages/student/LearningPage';
import MCQPractice from './pages/student/MCQPractice';
import MyProgress from './pages/student/MyProgress';
import PracticeHistory from './pages/student/PracticeHistory';
import Profile from './pages/student/Profile';
// Admin imports
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminQuestions from './pages/admin/AdminQuestions';
import AdminUsers from './pages/admin/AdminUsers';

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>

          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/unauthorized" element={<Unauthorized />} />
          <Route path="/admin/login" element={<AdminLogin />} />

          {/* Protected Student Routes */}
          <Route
            path="/student"
            element={
              <ProtectedRoute>
                <StudentLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<StudentDashboard />} />
            <Route path="aptitude-types" element={<AptitudeTypes />} />
            <Route path="quiz-prep" element={<QuizPrep />} />
            <Route path="topic/:topicId/select-level" element={<LevelSelector />} />
            <Route path="topic/:topicId/learn/:level" element={<LearningPage />} />
            <Route
              path="topic/:topicId/practice/:level"
              element={
                <LearningGuard>
                  <MCQPractice />
                </LearningGuard>
              }
            />
            <Route path="progress" element={<MyProgress />} />
            <Route path="history" element={<PracticeHistory />} />
            <Route path="profile" element={<Profile />} />
          </Route>


          {/* Admin Protected Routes */}
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/questions" element={<AdminQuestions />} />
          <Route path="/admin/users" element={<AdminUsers />} />

          {/* Redirects */}
          <Route path="/dashboard" element={<Navigate to="/student/dashboard" replace />} />
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;
