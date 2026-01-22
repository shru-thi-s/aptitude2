# Aptitude Learning Platform - Backend

A production-ready RESTful API for an Aptitude Learning Platform built with Node.js, Express.js, and MongoDB.

## Features

- 🔐 **JWT-based Authentication** with role-based access control
- 📚 **Topic Management** with difficulty levels and learning content
- ❓ **Question Bank** with MCQs, explanations, and computation steps
- ✅ **Attempt Tracking** with automatic evaluation
- 📊 **Progress Analytics** with domain-wise statistics
- 🎯 **Personalized Recommendations** based on performance
- ✨ **Input Validation** on all endpoints
- 🛡️ **Security Best Practices** with bcrypt and environment variables
- 📝 **Clean MVC Architecture** with services layer

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MongoDB with Mongoose ODM
- **Authentication:** JWT (jsonwebtoken)
- **Validation:** express-validator
- **Security:** bcrypt for password hashing
- **Dev Tools:** nodemon

## Project Structure

```
aptitude-platform-backend/
├── src/
│   ├── config/
│   │   └── db.js                 # Database connection
│   ├── models/
│   │   ├── User.js               # User schema
│   │   ├── Topic.js              # Topic schema
│   │   ├── LearningContent.js    # Learning content schema
│   │   ├── Question.js           # Question schema
│   │   ├── Attempt.js            # Attempt schema
│   │   └── Progress.js           # Progress tracking schema
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── topicController.js
│   │   ├── questionController.js
│   │   ├── attemptController.js
│   │   └── progressController.js
│   ├── services/
│   │   ├── authService.js        # Business logic for auth
│   │   ├── topicService.js
│   │   ├── questionService.js
│   │   ├── attemptService.js
│   │   └── progressService.js
│   ├── routes/
│   │   ├── authRoutes.js         # /api/v1/auth
│   │   ├── topicRoutes.js        # /api/v1/topics
│   │   ├── questionRoutes.js     # /api/v1/questions
│   │   ├── attemptRoutes.js      # /api/v1/attempts
│   │   └── progressRoutes.js     # /api/v1/progress
│   ├── middlewares/
│   │   ├── authMiddleware.js     # JWT verification
│   │   ├── roleMiddleware.js     # Role-based guards
│   │   ├── errorHandler.js       # Centralized error handling
│   │   └── validateRequest.js    # Validation middleware
│   ├── utils/
│   │   ├── validators.js         # Input validators
│   │   └── helpers.js            # Helper functions
│   ├── app.js                    # Express app setup
│   └── server.js                 # Server entry point
├── .env                          # Environment variables
├── .env.example                  # Environment template
├── .gitignore
├── package.json
└── README.md
```

## Installation

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or cloud instance)
- npm or yarn

### Setup

1. **Clone or navigate to the project:**
   ```bash
   cd aptitude-platform-backend
   ```

2. **Install dependencies:**
   ```bash
   npm install colors
   ```

3. **Configure environment variables:**
   
   Copy `.env.example` to `.env` and update the values:
   ```env
   PORT=5000
   NODE_ENV=development
   MONGO_URI=mongodb://localhost:27017/aptitude-platform
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
   JWT_EXPIRE=7d
   CLIENT_URL=http://localhost:5173
   ```

4. **Start MongoDB:**
   ```bash
   # If using local MongoDB
   mongod
   ```

5. **Run the server:**
   ```bash
   # Development mode with nodemon
   npm run dev

   # Production mode
   npm start
   ```

The server will start on `http://localhost:5000`

## API Documentation

### Base URL
```
http://localhost:5000/api/v1
```

### Authentication Endpoints

#### Register User
```http
POST /api/v1/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "student"  // optional: student, instructor, admin
}
```

#### Login
```http
POST /api/v1/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}

Response:
{
  "status": "success",
  "message": "Login successful",
  "data": {
    "user": { "id": "...", "name": "...", "email": "...", "role": "..." },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

#### Get Current User
```http
GET /api/v1/auth/me
Authorization: Bearer <token>
```

### Topic Endpoints

#### Get All Topics
```http
GET /api/v1/topics?page=1&limit=10&domain=Quantitative Aptitude&difficultyLevel=Basic
```

#### Get Topic by ID
```http
GET /api/v1/topics/:id
```

#### Create Topic (Admin/Instructor only)
```http
POST /api/v1/topics
Authorization: Bearer <token>
Content-Type: application/json

{
  "domain": "Quantitative Aptitude",
  "title": "Percentages",
  "description": "Learn about percentage calculations",
  "difficultyLevel": "Basic",
  "isPublished": true
}
```

#### Get Learning Content
```http
GET /api/v1/topics/:id/content
```

#### Create/Update Learning Content (Admin/Instructor only)
```http
POST /api/v1/topics/:id/content
Authorization: Bearer <token>
Content-Type: application/json

{
  "concepts": "Percentage is a way to express a number as a fraction of 100...",
  "formulas": [
    {
      "name": "Basic Percentage",
      "formula": "Percentage = (Value/Total) × 100",
      "description": "Calculate percentage of a value"
    }
  ],
  "shortcuts": [
    {
      "title": "Quick 10% calculation",
      "description": "Divide the number by 10"
    }
  ]
}
```

### Question Endpoints

#### Get Random Questions
```http
GET /api/v1/questions/random?topicId=<topicId>&difficultyLevel=Basic&count=5
```

#### Get Questions by Topic and Level
```http
GET /api/v1/questions/topic/:topicId/level/:level?limit=10
```

#### Create Question (Admin/Instructor only)
```http
POST /api/v1/questions
Authorization: Bearer <token>
Content-Type: application/json

{
  "questionText": "What is 20% of 150?",
  "options": ["20", "25", "30", "35"],
  "correctOptionIndex": 2,
  "explanation": "20% of 150 = (20/100) × 150 = 30",
  "computationSteps": [
    {
      "step": 1,
      "description": "Convert percentage to decimal",
      "calculation": "20/100 = 0.20"
    },
    {
      "step": 2,
      "description": "Multiply with the number",
      "calculation": "0.20 × 150 = 30"
    }
  ],
  "topicId": "<topic-id>",
  "difficultyLevel": "Basic",
  "marks": 1,
  "negativeMarks": 0.25,
  "timeLimit": 60
}
```

### Attempt Endpoints

#### Submit Attempt
```http
POST /api/v1/attempts/submit
Authorization: Bearer <token>
Content-Type: application/json

{
  "questionId": "<question-id>",
  "selectedOption": 2,
  "timeTaken": 45
}

Response:
{
  "status": "success",
  "message": "Attempt submitted successfully",
  "data": {
    "attempt": {
      "id": "...",
      "isCorrect": true,
      "marksObtained": 1,
      "timeTaken": 45
    },
    "correctAnswer": {
      "correctOptionIndex": 2,
      "correctOption": "30",
      "explanation": "20% of 150 = (20/100) × 150 = 30",
      "computationSteps": [...]
    }
  }
}
```

#### Get User Attempts
```http
GET /api/v1/attempts?page=1&limit=20
Authorization: Bearer <token>
```

#### Get Attempt Statistics
```http
GET /api/v1/attempts/statistics
Authorization: Bearer <token>

Response:
{
  "status": "success",
  "data": {
    "statistics": {
      "totalAttempts": 50,
      "correctAttempts": 40,
      "accuracy": 80,
      "totalMarks": 35,
      "averageTime": 52
    }
  }
}
```

### Progress Endpoints

#### Get User Progress
```http
GET /api/v1/progress?topicId=<topic-id>&difficultyLevel=Basic
Authorization: Bearer <token>
```

#### Get Progress Summary
```http
GET /api/v1/progress/summary
Authorization: Bearer <token>

Response:
{
  "status": "success",
  "data": {
    "summary": {
      "totalTopics": 10,
      "completedTopics": 3,
      "totalAttempts": 150,
      "correctAttempts": 120,
      "overallAccuracy": 80,
      "strengthAreas": [...],
      "improvementAreas": [...]
    }
  }
}
```

#### Get Domain-wise Progress
```http
GET /api/v1/progress/domains
Authorization: Bearer <token>
```

#### Get Learning Recommendations
```http
GET /api/v1/progress/recommendations
Authorization: Bearer <token>

Response:
{
  "status": "success",
  "data": {
    "recommendations": {
      "continue": [...],    // Topics to continue practicing
      "improve": [...],     // Topics needing improvement
      "master": [...]       // Topics already mastered
    }
  }
}
```

## User Roles

### Student (default)
- Access all topics and learning content
- Attempt questions
- View own progress and statistics
- Get personalized recommendations

### Instructor
- All student permissions
- Create and update topics
- Create and update questions
- Create and update learning content

### Admin
- All instructor permissions
- Delete topics, questions, and content
- Manage users (future feature)

## Testing the API

### Using Thunder Client / Postman

1. **Register a new user:**
   - POST to `/api/v1/auth/register`
   - Save the returned token

2. **Create a topic (as admin/instructor):**
   - First, manually update the user role in MongoDB to 'admin'
   - POST to `/api/v1/topics` with auth token

3. **Create learning content:**
   - POST to `/api/v1/topics/:topicId/content` with auth token

4. **Create questions:**
   - POST to `/api/v1/questions` with auth token

5. **Attempt questions:**
   - GET random questions: `/api/v1/questions/random`
   - POST attempt: `/api/v1/attempts/submit`

6. **Check progress:**
   - GET `/api/v1/progress/summary`
   - GET `/api/v1/progress/recommendations`

### Sample Test Flow

```bash
# 1. Register
POST http://localhost:5000/api/v1/auth/register
{
  "name": "Test Student",
  "email": "student@test.com",
  "password": "test123"
}

# 2. Login (save the token)
POST http://localhost:5000/api/v1/auth/login
{
  "email": "student@test.com",
  "password": "test123"
}

# 3. Get topics
GET http://localhost:5000/api/v1/topics

# 4. Get questions
GET http://localhost:5000/api/v1/questions/random?topicId=<id>&difficultyLevel=Basic&count=5

# 5. Submit attempt
POST http://localhost:5000/api/v1/attempts/submit
Authorization: Bearer <your-token>
{
  "questionId": "<question-id>",
  "selectedOption": 2,
  "timeTaken": 30
}

# 6. Check progress
GET http://localhost:5000/api/v1/progress/summary
Authorization: Bearer <your-token>
```

## Security Features

- ✅ Password hashing with bcrypt (10 salt rounds)
- ✅ JWT token-based authentication
- ✅ Role-based access control
- ✅ Input validation on all routes
- ✅ MongoDB injection prevention
- ✅ CORS configuration
- ✅ Environment variable protection
- ✅ Error handling without exposing stack traces in production

## Error Handling

All errors return a consistent format:

```json
{
  "status": "error",
  "message": "Error description",
  "errors": [...]  // Optional validation errors
}
```

Common HTTP status codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request / Validation Error
- `401` - Unauthorized
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `500` - Server Error

## Database Schema

### User
- name, email (unique), password (hashed), role, isActive, lastLogin

### Topic
- domain, title, description, difficultyLevel, isPublished, createdBy

### LearningContent
- topicId, concepts, formulas[], shortcuts[], examples[], tips[]

### Question
- questionText, options[], correctOptionIndex, explanation, computationSteps[], topicId, difficultyLevel, marks

### Attempt
- userId, questionId, selectedOption, isCorrect, timeTaken, marksObtained

### Progress
- userId, topicId, difficultyLevel, totalAttempts, correctAttempts, accuracy, isCompleted

## Future Enhancements

- [ ] Rate limiting on authentication routes
- [ ] Email verification
- [ ] Password reset functionality
- [ ] Test suites creation
- [ ] Pagination caching
- [ ] Real-time progress updates with WebSockets
- [ ] Advanced analytics dashboard
- [ ] Batch question upload
- [ ] Export progress reports

## Contributing

1. Follow the existing code structure
2. Use async/await for asynchronous operations
3. Implement proper error handling
4. Add input validation for new endpoints
5. Update this README for new features

## License

ISC

## Support

For issues or questions, please create an issue in the repository.

---

**Built with ❤️ for effective aptitude learning**
