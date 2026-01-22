const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
require('colors');
const app = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 5000;

// Connect to database and start server
const startServer = async () => {
  try {
    await connectDB();
    
    const server = app.listen(PORT, '0.0.0.0');
    
    server.on('listening', () => {
      const address = server.address();
      console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`.yellow.bold);
      console.log(`Server is listening on http://localhost:${PORT}`.cyan.bold);
      console.log(`Actual server address:`, address);
    });
    
    server.on('error', (error) => {
      console.log(`Server error: ${error.message}`.red);
      if (error.code === 'EADDRINUSE') {
        console.log(`Port ${PORT} is already in use`.red);
      }
      process.exit(1);
    });

    // Handle unhandled promise rejections
    process.on('unhandledRejection', (err, promise) => {
      console.log(`Unhandled Rejection: ${err.message}`.red);
      server.close(() => process.exit(1));
    });

    // Handle SIGTERM
    process.on('SIGTERM', () => {
      console.log('SIGTERM received. Shutting down gracefully'.yellow);
      server.close(() => process.exit(0));
    });

  } catch (error) {
    console.log(`Failed to start server: ${error.message}`.red);
    process.exit(1);
  }
};

startServer();

// Handle unhandled promise rejections
process.on('unhandledRejection', (err, promise) => {
  console.log(`Error: ${err.message}`.red);
  if (server) {
    server.close(() => process.exit(1));
  } else {
    process.exit(1);
  }
});
