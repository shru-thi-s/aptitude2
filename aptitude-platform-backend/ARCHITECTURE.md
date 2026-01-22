# 🏗️ Backend Architecture Overview

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT (Frontend)                        │
│                    (React/Vue with Vite)                        │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             │ HTTP/HTTPS
                             │ JSON
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                     EXPRESS.JS SERVER                            │
│                    (Node.js Runtime)                            │
│                                                                  │
│  ┌────────────────────────────────────────────────────────┐   │
│  │                    MIDDLEWARE LAYER                     │   │
│  │  • CORS          • JSON Parser    • URL Encoded        │   │
│  │  • Auth (JWT)    • Role Guards    • Validation         │   │
│  │  • Error Handler                                       │   │
│  └────────────────────────────────────────────────────────┘   │
│                             │                                   │
│  ┌────────────────────────────────────────────────────────┐   │
│  │                   ROUTES LAYER                          │   │
│  │  /api/v1/auth     • Register, Login, Profile           │   │
│  │  /api/v1/topics   • CRUD Topics & Content              │   │
│  │  /api/v1/questions • CRUD Questions, Random             │   │
│  │  /api/v1/attempts  • Submit, History, Stats             │   │
│  │  /api/v1/progress  • Summary, Domains, Recommendations  │   │
│  └────────────────────────────────────────────────────────┘   │
│                             │                                   │
│  ┌────────────────────────────────────────────────────────┐   │
│  │                 CONTROLLER LAYER                        │   │
│  │  • authController     • topicController                 │   │
│  │  • questionController • attemptController               │   │
│  │  • progressController                                   │   │
│  │  (Request validation, Response formatting)              │   │
│  └────────────────────────────────────────────────────────┘   │
│                             │                                   │
│  ┌────────────────────────────────────────────────────────┐   │
│  │                  SERVICE LAYER                          │   │
│  │  (Business Logic)                                       │   │
│  │  • authService     • topicService                       │   │
│  │  • questionService • attemptService                     │   │
│  │  • progressService                                      │   │
│  └────────────────────────────────────────────────────────┘   │
│                             │                                   │
│  ┌────────────────────────────────────────────────────────┐   │
│  │                   MODEL LAYER                           │   │
│  │  (Mongoose Schemas)                                     │   │
│  │  • User           • Topic         • LearningContent     │   │
│  │  • Question       • Attempt       • Progress            │   │
│  └────────────────────────────────────────────────────────┘   │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             │ Mongoose ODM
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                        MongoDB DATABASE                          │
│  • users          • topics        • learningcontents            │
│  • questions      • attempts      • progresses                  │
└─────────────────────────────────────────────────────────────────┘
```

---

## Request Flow Example

### User Authentication Flow
```
1. Client
   ↓
   POST /api/v1/auth/register { name, email, password, role }
   ↓
2. Middleware
   ↓
   • Parse JSON body
   • Validate input (express-validator)
   ↓
3. Route (authRoutes.js)
   ↓
   Match POST /register
   ↓
4. Controller (authController.js)
   ↓
   • Extract request data
   • Call service layer
   ↓
5. Service (authService.js)
   ↓
   • Check if user exists
   • Hash password (bcrypt)
   • Create user
   • Generate JWT token
   ↓
6. Model (User.js)
   ↓
   • Validate schema
   • Save to MongoDB
   ↓
7. Database
   ↓
   Store user document
   ↓
8. Response
   ↓
   { status: "success", data: { user, token } }
```

### Question Attempt Flow
```
1. Client (with JWT token)
   ↓
   POST /api/v1/attempts/submit
   { questionId, selectedOption, timeTaken }
   ↓
2. Middleware
   ↓
   • Verify JWT token
   • Extract user from token
   • Validate input
   ↓
3. Route (attemptRoutes.js)
   ↓
   Match POST /submit (protected)
   ↓
4. Controller (attemptController.js)
   ↓
   Call attemptService.submitAttempt()
   ↓
5. Service (attemptService.js)
   ↓
   • Fetch question with answer
   • Evaluate if correct
   • Calculate marks
   • Save attempt
   • Update progress (async)
   ↓
6. Models
   ↓
   • Question: Get correct answer
   • Attempt: Save attempt record
   • Progress: Update statistics
   ↓
7. Response
   ↓
   {
     attempt: { isCorrect, marksObtained },
     correctAnswer: { explanation, steps }
   }
```

---

## Data Flow Diagram

### Progress Tracking System
```
Student Attempts Question
         ↓
   Attempt Service
         ↓
    ┌────┴────┐
    ↓         ↓
Save Attempt  Update Progress
    ↓         ↓
  Attempt   Progress
   Model     Model
    ↓         ↓
  ┌─┴────────┴─┐
  │  MongoDB   │
  └────────────┘
         ↓
    Calculate:
    • Accuracy
    • Average Time
    • Strengths
    • Weaknesses
         ↓
  Recommendations
```

---

## File Organization

### Layer by Layer Breakdown

```
src/
│
├── server.js              # Entry point, MongoDB connection
│   └── Imports app.js
│
├── app.js                 # Express setup, middleware, routes
│   └── Mounts all routes
│
├── config/
│   └── db.js             # Database connection logic
│
├── models/               # Data schemas
│   ├── User.js          # name, email, password, role
│   ├── Topic.js         # domain, title, difficulty
│   ├── LearningContent.js # concepts, formulas, tips
│   ├── Question.js      # MCQ with explanation
│   ├── Attempt.js       # user attempts
│   └── Progress.js      # performance tracking
│
├── routes/              # API endpoints
│   ├── authRoutes.js    # /api/v1/auth/*
│   ├── topicRoutes.js   # /api/v1/topics/*
│   ├── questionRoutes.js # /api/v1/questions/*
│   ├── attemptRoutes.js # /api/v1/attempts/*
│   └── progressRoutes.js # /api/v1/progress/*
│
├── controllers/         # Request handlers
│   ├── authController.js
│   ├── topicController.js
│   ├── questionController.js
│   ├── attemptController.js
│   └── progressController.js
│
├── services/           # Business logic
│   ├── authService.js
│   ├── topicService.js
│   ├── questionService.js
│   ├── attemptService.js
│   └── progressService.js
│
├── middlewares/        # Request interceptors
│   ├── authMiddleware.js    # JWT verification
│   ├── roleMiddleware.js    # Role checks
│   ├── errorHandler.js      # Error handling
│   └── validateRequest.js   # Validation
│
└── utils/              # Helper functions
    ├── validators.js   # Input validators
    └── helpers.js      # Utility functions
```

---

## Security Architecture

```
┌─────────────────────────────────────────────┐
│           SECURITY LAYERS                    │
├─────────────────────────────────────────────┤
│                                              │
│  1. Environment Variables (.env)             │
│     • JWT_SECRET                             │
│     • MONGO_URI                              │
│     • Sensitive configs                      │
│                                              │
│  2. CORS                                     │
│     • Restrict origins                       │
│     • Control methods                        │
│                                              │
│  3. Password Security                        │
│     • bcrypt hashing (10 rounds)             │
│     • Never store plain passwords            │
│                                              │
│  4. JWT Authentication                       │
│     • Token-based auth                       │
│     • 7-day expiration                       │
│     • Bearer token scheme                    │
│                                              │
│  5. Role-Based Access                        │
│     • Student (limited)                      │
│     • Instructor (content creation)          │
│     • Admin (full access)                    │
│                                              │
│  6. Input Validation                         │
│     • express-validator                      │
│     • Schema validation (Mongoose)           │
│     • Sanitization                           │
│                                              │
│  7. Error Handling                           │
│     • No stack traces in production          │
│     • Consistent error format                │
│     • Proper status codes                    │
│                                              │
└─────────────────────────────────────────────┘
```

---

## Database Schema Relationships

```
┌──────────┐
│   User   │
└────┬─────┘
     │
     │ createdBy
     ├───────────────┐
     │               │
     ▼               ▼
┌─────────┐    ┌──────────┐
│  Topic  │    │ Question │
└────┬────┘    └────┬─────┘
     │              │
     │ topicId      │ topicId
     ▼              ▼
┌──────────────┐  ┌─────────┐
│Learning      │  │ Attempt │◄───userId───┐
│Content       │  └────┬────┘             │
└──────────────┘       │ questionId       │
                       ▼                  │
                  ┌─────────┐             │
                  │Progress │◄────────────┘
                  └─────────┘
                  userId, topicId
```

---

## API Endpoint Map

```
/api/v1
├── /auth
│   ├── POST   /register        (Public)
│   ├── POST   /login           (Public)
│   ├── GET    /me              (Protected)
│   ├── PUT    /profile         (Protected)
│   └── POST   /logout          (Protected)
│
├── /topics
│   ├── GET    /                (Public)
│   ├── GET    /:id             (Public)
│   ├── POST   /                (Instructor/Admin)
│   ├── PUT    /:id             (Instructor/Admin)
│   ├── DELETE /:id             (Admin)
│   ├── GET    /:id/content     (Public)
│   ├── POST   /:id/content     (Instructor/Admin)
│   └── DELETE /:id/content     (Admin)
│
├── /questions
│   ├── GET    /                (Protected)
│   ├── GET    /:id             (Protected)
│   ├── GET    /random          (Public)
│   ├── GET    /topic/:id/level/:level (Public)
│   ├── POST   /                (Instructor/Admin)
│   ├── PUT    /:id             (Instructor/Admin)
│   └── DELETE /:id             (Admin)
│
├── /attempts
│   ├── POST   /submit          (Protected)
│   ├── GET    /                (Protected)
│   └── GET    /statistics      (Protected)
│
└── /progress
    ├── GET    /                (Protected)
    ├── GET    /summary         (Protected)
    ├── GET    /domains         (Protected)
    ├── GET    /recommendations (Protected)
    ├── GET    /topic/:id       (Protected)
    └── PUT    /                (Protected)
```

---

## Technology Stack Details

### Core Dependencies
```json
{
  "express": "5.2.1",        // Web framework
  "mongoose": "9.0.1",       // MongoDB ODM
  "jsonwebtoken": "9.0.3",   // JWT auth
  "bcrypt": "6.0.0",         // Password hashing
  "express-validator": "7.3.1", // Input validation
  "cors": "2.8.5",           // CORS middleware
  "dotenv": "17.2.3",        // Environment vars
  "colors": "1.4.0"          // Console colors
}
```

### Dev Dependencies
```json
{
  "nodemon": "3.1.11"        // Auto-reload
}
```

---

## Performance Considerations

### Database Optimization
```javascript
// Indexes created on:
• User: email (unique)
• Topic: domain + difficultyLevel, isPublished
• Question: topicId + difficultyLevel, isActive
• Attempt: userId + questionId, userId + createdAt
• Progress: userId + topicId + difficultyLevel (unique)
```

### Query Optimization
- Pagination on list endpoints
- Select only required fields
- Populate references efficiently
- Use lean queries where appropriate

---

## Monitoring & Logging

### Current Implementation
```javascript
// Console logs with colors
✓ MongoDB connection status
✓ Server start confirmation
✓ Error stack traces (dev mode)
```

### Production Recommendations
- Winston for structured logging
- Morgan for HTTP request logging
- Sentry for error tracking
- New Relic for performance monitoring

---

## Scalability Path

### Current State: Monolithic
```
Single Node.js Server
       ↓
  Single MongoDB
```

### Future Scaling Options
```
1. Horizontal Scaling
   ├── Load Balancer
   ├── Multiple Node.js instances
   └── MongoDB Replica Set

2. Caching Layer
   ├── Redis for sessions
   ├── Cache frequent queries
   └── Rate limiting storage

3. Microservices (if needed)
   ├── Auth Service
   ├── Content Service
   ├── Analytics Service
   └── API Gateway
```

---

## Development Workflow

```
1. Development
   ├── Write code
   ├── Test locally (npm run dev)
   └── Use seed data (npm run seed)

2. Testing
   ├── API testing (Thunder Client)
   ├── Database verification (Compass)
   └── Manual testing scenarios

3. Deployment
   ├── Environment setup
   ├── Database migration
   ├── Deploy application
   └── Monitor logs

4. Maintenance
   ├── Update dependencies
   ├── Monitor performance
   ├── Backup database
   └── Fix issues
```

---

## Key Design Decisions

✅ **MVC + Services Pattern**
   - Separation of concerns
   - Easy to test and maintain

✅ **JWT over Sessions**
   - Stateless authentication
   - Better for API consumption

✅ **Role-based Middleware**
   - Flexible access control
   - Easy to extend

✅ **Mongoose ODM**
   - Schema validation
   - Rich query API
   - Easy relationships

✅ **Express Validator**
   - Comprehensive validation
   - Request sanitization
   - Chain validations

---

This architecture provides:
- ✅ **Scalability** - Easy to scale horizontally
- ✅ **Maintainability** - Clean separation of concerns
- ✅ **Security** - Multiple security layers
- ✅ **Performance** - Optimized queries and indexes
- ✅ **Flexibility** - Easy to extend and modify

**Ready for production and future growth! 🚀**
