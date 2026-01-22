const express = require('express');
const cors = require('cors');
const errorHandler = require('./middlewares/errorHandler');

// Create Express app
const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS Configuration
const corsOptions = {
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
  optionsSuccessStatus: 200
};
app.use(cors(corsOptions));


// API Routes
app.use('/api/v1/auth', require('./routes/authRoutes'));
app.use('/api/v1/courses', require('./routes/courseRoutes'));
app.use('/api/v1/modules', require('./routes/moduleRoutes'));
app.use('/api/v1/units', require('./routes/learningUnitRoutes'));
app.use('/api/v1/topics', require('./routes/topicRoutes'));
app.use('/api/v1/questions', require('./routes/questionRoutes'));
app.use('/api/v1/attempts', require('./routes/attemptRoutes'));
app.use('/api/v1/progress', require('./routes/progressRoutes'));
app.use('/api/v1/learning-content', require('./routes/learningContentRoutes'));
app.use('/api/v1/learning-progress', require('./routes/learningProgressRoutes'));
app.use('/api/v1/admin', require('./routes/adminRoutes'));
app.use('/api/v1/admin/mcqs', require('./routes/adminMCQRoutes'));

// Health check route
app.get('/health', (req, res) => {
  res.status(200).json({ 
    status: 'success',
    message: 'Aptitude Platform API is running',
    timestamp: new Date().toISOString()
  });
});

// 404 Handler - must come before error handler
app.use((req, res, next) => {
  res.status(404).json({
    status: 'error',
    message: `Route ${req.originalUrl} not found`
  });
});

// Error Handler (must be last)
app.use(errorHandler);

module.exports = app;
