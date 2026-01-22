import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import './Dashboard.css';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <h1>Aptitude Platform</h1>
        <div className="user-info">
          <span>Welcome, {user?.name}</span>
          <button onClick={handleLogout} className="logout-button">
            Logout
          </button>
        </div>
      </header>

      <main className="dashboard-main">
        <div className="welcome-card">
          <h2>Welcome to Your Dashboard</h2>
          <p>Hello, {user?.name}! You are logged in as a <strong>{user?.role}</strong>.</p>
          
          <div className="user-details">
            <p><strong>Email:</strong> {user?.email}</p>
            <p><strong>Role:</strong> {user?.role}</p>
          </div>

          <div className="quick-stats">
            <div className="stat-card">
              <h3>0</h3>
              <p>Questions Attempted</p>
            </div>
            <div className="stat-card">
              <h3>0%</h3>
              <p>Accuracy</p>
            </div>
            <div className="stat-card">
              <h3>0</h3>
              <p>Topics Covered</p>
            </div>
          </div>

          <p className="coming-soon">🚀 More features coming soon!</p>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
