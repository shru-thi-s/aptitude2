import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/GlobalLoading.css';

const AdminRoute = ({ children }) => {
  const { isAuthenticated, user, loading } = useAuth();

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

  if (user?.role !== 'admin') {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};

export default AdminRoute;
