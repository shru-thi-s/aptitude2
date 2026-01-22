import axios from 'axios';

const API_URL = 'http://localhost:5000/api/v1';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000, // 15 second timeout
});

// Add token to requests if available
api.interceptors.request.use(
  (config) => {
    // Use adminToken for /admin routes, else use token
    const isAdminRoute = config.url && config.url.startsWith('/admin');
    const adminToken = localStorage.getItem('adminToken');
    const userToken = localStorage.getItem('token');
    if (isAdminRoute && adminToken) {
      config.headers.Authorization = `Bearer ${adminToken}`;
    } else if (!isAdminRoute && userToken) {
      config.headers.Authorization = `Bearer ${userToken}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle response errors with better messages
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle network errors
    if (!error.response) {
      if (error.code === 'ECONNABORTED') {
        error.message = 'Request timed out. Please check your connection and try again.';
      } else {
        error.message = 'Unable to connect to server. Please check your internet connection.';
      }
      console.error('Network Error:', error.message);
    }
    
    // Handle authentication errors
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    
    // Handle server errors with user-friendly messages
    if (error.response?.status >= 500) {
      error.userMessage = 'Something went wrong on our end. Please try again later.';
    }
    
    return Promise.reject(error);
  }
);

export default api;
