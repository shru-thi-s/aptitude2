import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import './Auth.css';

const AdminLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const validateForm = () => {
    if (!email.trim()) {
      setError('Email is required');
      return false;
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setError('Please enter a valid email');
      return false;
    }
    if (!password) {
      setError('Password is required');
      return false;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!validateForm()) return;

    setLoading(true);
    try {
      const res = await api.post('/auth/admin-login', { email, password });
      localStorage.setItem('adminToken', res.data.data.token);
      navigate('/admin/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      {/* Blurred Background Image */}
      <div className="auth-background"></div>

      <div className="auth-card">
        <div className="auth-logo">
          <span className="logo-icon">🎓</span>
          <span className="logo-text">AptitudeHub</span>
        </div>

        <div className="auth-header">
          <h1>Admin Login</h1>
          <p>Access the admin dashboard</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          {error && <div className="error-message">⚠️ {error}</div>}

          <div className="form-group">
            <label htmlFor="email">
              <span className="label-icon">📧</span> Email Address
            </label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">
              <span className="label-icon">🔒</span> Password
            </label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              disabled={loading}
            />
          </div>

          <button type="submit" className="auth-button" disabled={loading}>
            {loading ? (
              <>
                <span className="btn-spinner"></span>
                Logging in...
              </>
            ) : (
              <>
                Login as Admin <span className="btn-arrow">→</span>
              </>
            )}
          </button>
        </form>

        <div className="auth-divider">
          <span>Back to Student Portal</span>
        </div>

        <div className="auth-footer">
          <Link to="/" className="register-link">
            <span>Login as Student</span>
            <span className="link-arrow">→</span>
          </Link>
        </div>

        <div className="auth-features">
          <div className="feature-item">
            <span>👥</span>
            <span>Manage Users</span>
          </div>
          <div className="feature-item">
            <span>📊</span>
            <span>View Analytics</span>
          </div>
          <div className="feature-item">
            <span>📚</span>
            <span>Content Management</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
