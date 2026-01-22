import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/GlobalLoading.css';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="global-loading">
        <div className="global-loading-content">
          <div className="global-spinner"></div>
          <h2>AptiLearn</h2>
          <p>Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;
