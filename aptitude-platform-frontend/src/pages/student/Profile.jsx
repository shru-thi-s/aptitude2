import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';
import './StudentPages.css';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Edit mode state
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Fetch user profile from API
  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await api.get('/auth/me');
        setProfile(response.data.data.user);
        setEditName(response.data.data.user.name || '');
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load profile');
        // Fallback to context user if API fails
        if (user) {
          setProfile(user);
          setEditName(user.name || '');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [user]);

  // Handle edit toggle
  const handleEditClick = () => {
    setIsEditing(true);
    setEditName(profile?.name || '');
    setSaveError(null);
    setSaveSuccess(false);
  };

  // Handle cancel edit
  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditName(profile?.name || '');
    setSaveError(null);
  };

  // Handle save profile
  const handleSaveProfile = async () => {
    if (!editName.trim()) {
      setSaveError('Name cannot be empty');
      return;
    }

    setSaving(true);
    setSaveError(null);
    setSaveSuccess(false);

    try {
      const response = await api.put('/auth/profile', { name: editName.trim() });
      const updatedUser = response.data.data.user;
      
      // Update local state
      setProfile(updatedUser);
      setIsEditing(false);
      setSaveSuccess(true);

      // Update auth context (this also updates localStorage)
      if (updateUser) {
        updateUser(updatedUser);
      }

      // Clear success message after 3 seconds
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      setSaveError(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  // Get initials for avatar
  const getInitials = (name) => {
    if (!name) return '?';
    const parts = name.split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.charAt(0).toUpperCase();
  };

  // Get greeting based on time
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  if (loading) {
    return (
      <div className="profile-page">
        <div className="profile-hero">
          <div className="profile-hero-content">
            <div className="loading-state profile-loading">
              <div className="loading-spinner"></div>
              <p>Loading your profile...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error && !profile) {
    return (
      <div className="profile-page">
        <div className="profile-hero">
          <div className="profile-hero-content">
            <div className="error-state">
              <div className="error-icon">⚠️</div>
              <h3>Error Loading Profile</h3>
              <p>{error}</p>
              <button className="action-btn primary" onClick={() => window.location.reload()}>
                Try Again
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-page">
      {/* Hero Section with Avatar */}
      <div className="profile-hero">
        <div className="profile-hero-bg">
          <div className="hero-shape hero-shape-1"></div>
          <div className="hero-shape hero-shape-2"></div>
          <div className="hero-shape hero-shape-3"></div>
        </div>
        <div className="profile-hero-content">
          <div className="profile-avatar-wrapper">
            <div className="profile-avatar-large">
              <span>{getInitials(profile?.name)}</span>
            </div>
            <div className="avatar-ring"></div>
          </div>
          <div className="profile-greeting">
            <span className="greeting-text">{getGreeting()}</span>
            <h1 className="profile-name">{profile?.name || 'Student'}</h1>
            <span className="profile-role-tag">
              <span className="role-icon">🎓</span>
              {profile?.role || 'Student'}
            </span>
          </div>
        </div>
      </div>

      {saveSuccess && (
        <div className="success-toast">
          <span className="toast-icon">✓</span>
          Profile updated successfully!
        </div>
      )}

      {/* Main Content */}
      <div className="profile-content">
        {/* Info Cards */}
        <div className="profile-cards-grid">
          {/* Personal Info Card */}
          <div className="profile-info-card">
            <div className="card-header">
              <div className="card-icon">
                <span>👤</span>
              </div>
              <h2>Personal Information</h2>
            </div>
            <div className="card-body">
              <div className="info-row">
                <div className="info-label">
                  <span className="label-icon">📝</span>
                  Full Name
                </div>
                {isEditing ? (
                  <div className="edit-field-inline">
                    <input
                      type="text"
                      className="profile-input-modern"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      placeholder="Enter your name"
                      autoFocus
                    />
                    {saveError && <span className="field-error">{saveError}</span>}
                  </div>
                ) : (
                  <div className="info-value">{profile?.name || 'Not set'}</div>
                )}
              </div>
              <div className="info-row">
                <div className="info-label">
                  <span className="label-icon">📧</span>
                  Email Address
                </div>
                <div className="info-value">{profile?.email || 'Not set'}</div>
              </div>
              <div className="info-row">
                <div className="info-label">
                  <span className="label-icon">📅</span>
                  Member Since
                </div>
                <div className="info-value">
                  {profile?.createdAt 
                    ? new Date(profile.createdAt).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })
                    : 'N/A'
                  }
                </div>
              </div>
            </div>
          </div>

          {/* Stats Card */}
          <div className="profile-stats-card">
            <div className="card-header">
              <div className="card-icon stats-icon">
                <span>📊</span>
              </div>
              <h2>Quick Stats</h2>
            </div>
            <div className="card-body">
              <div className="mini-stats-grid">
                <div className="mini-stat">
                  <div className="mini-stat-icon">🎯</div>
                  <div className="mini-stat-info">
                    <span className="mini-stat-label">Status</span>
                    <span className="mini-stat-value active">Active</span>
                  </div>
                </div>
                <div className="mini-stat">
                  <div className="mini-stat-icon">⭐</div>
                  <div className="mini-stat-info">
                    <span className="mini-stat-label">Level</span>
                    <span className="mini-stat-value">Learner</span>
                  </div>
                </div>
                <div className="mini-stat">
                  <div className="mini-stat-icon">🏆</div>
                  <div className="mini-stat-info">
                    <span className="mini-stat-label">Badges</span>
                    <span className="mini-stat-value">Coming Soon</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Actions Section */}
        <div className="profile-actions-section">
          <h2 className="section-title">
            <span className="section-icon">⚙️</span>
            Account Settings
          </h2>
          <div className="action-cards">
            {isEditing ? (
              <>
                <button 
                  className="action-card-btn save"
                  onClick={handleSaveProfile}
                  disabled={saving}
                >
                  <span className="action-card-icon">💾</span>
                  <span className="action-card-text">
                    <strong>{saving ? 'Saving...' : 'Save Changes'}</strong>
                    <small>Update your profile information</small>
                  </span>
                </button>
                <button 
                  className="action-card-btn cancel"
                  onClick={handleCancelEdit}
                  disabled={saving}
                >
                  <span className="action-card-icon">✕</span>
                  <span className="action-card-text">
                    <strong>Cancel</strong>
                    <small>Discard changes</small>
                  </span>
                </button>
              </>
            ) : (
              <>
                <button className="action-card-btn" onClick={handleEditClick}>
                  <span className="action-card-icon">✏️</span>
                  <span className="action-card-text">
                    <strong>Edit Profile</strong>
                    <small>Update your personal details</small>
                  </span>
                  <span className="action-arrow">→</span>
                </button>
                <button className="action-card-btn">
                  <span className="action-card-icon">🔒</span>
                  <span className="action-card-text">
                    <strong>Change Password</strong>
                    <small>Update your security credentials</small>
                  </span>
                  <span className="action-arrow">→</span>
                </button>
                <button className="action-card-btn">
                  <span className="action-card-icon">🔔</span>
                  <span className="action-card-text">
                    <strong>Notifications</strong>
                    <small>Manage your notification preferences</small>
                  </span>
                  <span className="action-arrow">→</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
