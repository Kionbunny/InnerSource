# Knowledge Transfer Documentation - InnerSource Portal Backend

**Document Version:** 1.0  
**Last Updated:** October 31, 2025  
**Target Audience:** New developers, maintainers, DevOps engineers

---

## Table of Contents

1. [System Overview](#1-system-overview)
2. [Architecture Deep Dive](#2-architecture-deep-dive)
3. [Database Design](#3-database-design)
4. [Authentication & Authorization](#4-authentication--authorization)
5. [API Endpoints Reference](#5-api-endpoints-reference)
6. [Code Organization](#6-code-organization)
7. [Key Design Patterns](#7-key-design-patterns)
8. [Error Handling Strategy](#8-error-handling-strategy)
9. [Security Implementation](#9-security-implementation)
10. [External Integrations](#10-external-integrations)
11. [Development Workflow](#11-development-workflow)
12. [Deployment Guide](#12-deployment-guide)
13. [Troubleshooting Guide](#13-troubleshooting-guide)
14. [Best Practices](#14-best-practices)
15. [Future Enhancements](#15-future-enhancements)

---

## 1. System Overview

### 1.1 What is the InnerSource Portal?

The InnerSource Portal is a centralized platform for managing internal open-source projects within an organization. It enables:

- **Project Discovery:** Browse and search internal repositories
- **Access Management:** Request and approve project access
- **Onboarding:** Automated project creation and setup workflows
- **Collaboration:** Track contributors, owners, and project statistics
- **GitHub Integration:** Sync repository data and validate URLs

### 1.2 Tech Stack

| Layer | Technology | Version | Purpose |
|-------|-----------|---------|---------|
| **Runtime** | Node.js | 18+ LTS | JavaScript runtime |
| **Framework** | Express.js | 4.18.2 | Web framework |
| **Database** | Azure SQL | Latest | Relational database |
| **ORM/Query** | mssql | 10.0.1 | SQL Server driver |
| **Authentication** | JWT | - | Stateless auth |
| **Validation** | express-validator | 7.0.1 | Input validation |
| **Logging** | Winston | 3.11.0 | Structured logging |
| **Security** | Helmet, CORS | Latest | HTTP security |
| **External API** | GitHub REST API | v3 | Repository data |

### 1.3 System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         Client Layer                            │
│         (React Frontend / Mobile App / API Consumers)           │
└────────────────────────────┬────────────────────────────────────┘
                             │ HTTPS/JSON
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                      API Gateway / NGINX                        │
│                  (Load Balancing, SSL, CORS)                    │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                    Express.js Application                       │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │ Middleware   │  │  Routes      │  │ Controllers  │         │
│  │ - Auth       │→ │ - Users      │→ │ - Business   │         │
│  │ - Validation │  │ - Projects   │  │   Logic      │         │
│  │ - Error      │  │ - Requests   │  │              │         │
│  └──────────────┘  └──────────────┘  └──────┬───────┘         │
│                                              │                  │
│  ┌──────────────┐  ┌──────────────┐         │                  │
│  │   Models     │← │   Services   │←────────┘                  │
│  │ - Data Layer │  │ - GitHub API │                            │
│  │ - SQL Queries│  │ - Email      │                            │
│  └──────┬───────┘  └──────────────┘                            │
└─────────┼──────────────────────────────────────────────────────┘
          │                           │
          ▼                           ▼
┌──────────────────────┐   ┌──────────────────────┐
│   Azure SQL DB       │   │   GitHub API         │
│  - Projects          │   │  - Repo Stats        │
│  - Users             │   │  - Validation        │
│  - Access Requests   │   │  - Metadata          │
│  - Contributors      │   │                      │
└──────────────────────┘   └──────────────────────┘
```

### 1.4 Key Features

1. **User Management**
   - Registration with email/GitHub username
   - JWT-based authentication
   - Role-based access (admin/user)
   - Profile management

2. **Project Management**
   - CRUD operations for projects
   - Full-text search
   - Trending projects algorithm
   - GitHub repository sync
   - Owner and contributor tracking

3. **Access Request Workflow**
   - Users request project access
   - Admins/owners approve/reject
   - Automatic contributor addition

4. **Onboarding Workflow**
   - Users propose new projects
   - GitHub URL validation
   - Admin approval creates project
   - Requester becomes owner

---

## 2. Architecture Deep Dive

### 2.1 Layered Architecture

The application follows a **4-layer architecture**:

```
┌─────────────────────────────────────┐
│        Routes Layer                 │  ← API endpoints, validation rules
├─────────────────────────────────────┤
│     Controllers Layer               │  ← Request handling, response formatting
├─────────────────────────────────────┤
│      Services Layer                 │  ← Business logic, external APIs
├─────────────────────────────────────┤
│       Models Layer                  │  ← Database queries, data access
└─────────────────────────────────────┘
```

**Benefits:**
- **Separation of Concerns:** Each layer has a single responsibility
- **Testability:** Layers can be tested independently
- **Maintainability:** Changes in one layer don't affect others
- **Scalability:** Easy to replace/upgrade individual components

### 2.2 Request Flow

```
1. Client sends HTTP request
         ↓
2. Express middleware chain:
   - CORS check
   - Helmet security headers
   - Body parsing
   - Request logging (Morgan)
   - Rate limiting
         ↓
3. Route matching (Express Router)
         ↓
4. Input validation (express-validator)
         ↓
5. Authentication middleware (JWT verify)
         ↓
6. Authorization middleware (role check)
         ↓
7. Controller function
   - Parse request
   - Call service/model
   - Handle business logic
         ↓
8. Model/Service
   - Database queries
   - External API calls
   - Data transformation
         ↓
9. Response formatting
   - Success: {success: true, data: ...}
   - Error: {success: false, error: ...}
         ↓
10. Error handler middleware (if error)
         ↓
11. Send response to client
```

### 2.3 Middleware Chain

**Order matters!** Middleware executes in the order defined:

```javascript
// 1. Security first
app.use(helmet());
app.use(cors(corsOptions));

// 2. Parsing
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 3. Logging
app.use(morgan('combined', { stream: logger.stream }));

// 4. Rate limiting
app.use('/api/', limiter);

// 5. Compression
app.use(compression());

// 6. Routes
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/projects', projectRoutes);
// ...

// 7. Error handler (MUST be last)
app.use(errorHandler);
```

### 2.4 Database Connection Management

**Connection Pooling Strategy:**

```javascript
// Singleton pattern for database connection
const pool = new sql.ConnectionPool({
  server: config.database.server,
  database: config.database.database,
  user: config.database.user,
  password: config.database.password,
  options: {
    encrypt: true,
    trustServerCertificate: false
  },
  pool: {
    max: 10,        // Maximum connections
    min: 2,         // Minimum connections
    idleTimeoutMillis: 30000
  }
});
```

**Benefits:**
- Reuses connections (faster than creating new ones)
- Prevents connection exhaustion
- Automatic connection recycling
- Better performance under load

**Connection Lifecycle:**

```
App Start → Pool Created → Connections Opened (min: 2)
                              ↓
Query Request → Borrow connection from pool
                              ↓
Execute Query → Return connection to pool
                              ↓
Idle Timeout → Close excess connections (keep min: 2)
                              ↓
App Shutdown → Close all connections gracefully
```

---

## 3. Database Design

### 3.1 Database Schema

#### Entity Relationship Diagram

```
┌──────────────┐          ┌──────────────────┐
│    users     │          │    projects      │
├──────────────┤          ├──────────────────┤
│ userId (PK)  │←─────────┤ userId (FK)      │
│ name         │    1:N   │ projectId (PK)   │
│ email        │          │ title            │
│ gitUsername  │          │ about            │
│ role         │          │ repoUrl          │
│ createdAt    │          │ techStack        │
└──────┬───────┘          └─────┬────────────┘
       │                        │
       │ 1:N                    │ 1:N
       │                        │
       ▼                        ▼
┌──────────────────┐    ┌──────────────────┐
│ access_requests  │    │   contributors   │
├──────────────────┤    ├──────────────────┤
│ requestId (PK)   │    │ contributorId PK │
│ userId (FK)      │    │ projectId (FK)   │
│ projectId (FK)   │    │ userId (FK)      │
│ status           │    │ contributionType │
│ requestedDate    │    │ joinedDate       │
└──────────────────┘    └──────────────────┘
       
       │ 1:N                    │ 1:N
       │                        │
       ▼                        ▼
┌────────────────────┐  ┌──────────────────┐
│ onboarding_requests│  │ project_owners   │
├────────────────────┤  ├──────────────────┤
│ onboardingId (PK)  │  │ id (PK)          │
│ userId (FK)        │  │ projectId (FK)   │
│ projectTitle       │  │ userId (FK)      │
│ repoUrl            │  │ assignedDate     │
│ status             │  └──────────────────┘
│ submittedDate      │
└────────────────────┘
```

### 3.2 Table Details

#### **users** Table
```sql
CREATE TABLE users (
    userId INT PRIMARY KEY IDENTITY(1,1),
    name NVARCHAR(255) NOT NULL,
    email NVARCHAR(255) UNIQUE NOT NULL,
    gitUsername NVARCHAR(255),
    role NVARCHAR(50) DEFAULT 'user',
    createdAt DATETIME DEFAULT GETDATE()
);
```

**Key Points:**
- No password storage (email-based auth for simplicity)
- `role` can be 'user' or 'admin'
- `gitUsername` links to GitHub profile
- Auto-increment `userId`

#### **projects** Table
```sql
CREATE TABLE projects (
    projectId INT PRIMARY KEY IDENTITY(1,1),
    title NVARCHAR(255) NOT NULL,
    about NVARCHAR(MAX),
    repoUrl NVARCHAR(500) UNIQUE,
    userId INT FOREIGN KEY REFERENCES users(userId),
    techStack NVARCHAR(MAX),
    sourceHost NVARCHAR(100),
    stars INT DEFAULT 0,
    forks INT DEFAULT 0,
    openIssues INT DEFAULT 0,
    lastUpdated DATETIME,
    createdAt DATETIME DEFAULT GETDATE()
);
```

**Key Points:**
- `userId` is the creator (not necessarily owner)
- `sourceHost` = 'GitHub', 'GitLab', etc.
- Stats (`stars`, `forks`, `openIssues`) sync from GitHub
- Full-text search on `title`, `about`, `techStack`

### 3.3 Indexes

**Performance Optimization:**

```sql
-- Email lookup (login)
CREATE INDEX idx_users_email ON users(email);

-- Project search
CREATE INDEX idx_projects_title ON projects(title);
CREATE INDEX idx_projects_techStack ON projects(techStack);
CREATE INDEX idx_projects_sourceHost ON projects(sourceHost);

-- Foreign keys (auto-indexed in most cases)
CREATE INDEX idx_contributors_userId ON contributors(userId);
CREATE INDEX idx_contributors_projectId ON contributors(projectId);
```

### 3.4 Data Relationships

| Relationship | Type | Description |
|-------------|------|-------------|
| User → Projects | 1:N | User creates many projects |
| Project → Contributors | 1:N | Project has many contributors |
| User → Contributors | 1:N | User contributes to many projects |
| User → Access Requests | 1:N | User makes many access requests |
| Project → Access Requests | 1:N | Project receives many requests |
| User → Onboarding Requests | 1:N | User proposes many projects |
| Project → Owners | N:N | Project has multiple owners |

---

## 4. Authentication & Authorization

### 4.1 JWT Token Structure

**Access Token Payload:**
```json
{
  "userId": 123,
  "email": "user@example.com",
  "role": "user",
  "iat": 1698765432,
  "exp": 1699370232
}
```

**Token Generation Flow:**

```javascript
// 1. User logs in with email
POST /api/v1/users/login
Body: { "email": "user@example.com" }

// 2. Server validates email exists
const user = await UserModel.findByEmail(email);
if (!user) throw new Error('User not found');

// 3. Generate JWT
const token = jwt.sign(
  { userId: user.userId, email: user.email, role: user.role },
  process.env.JWT_SECRET,
  { expiresIn: process.env.JWT_EXPIRE }
);

// 4. Return token
return { accessToken: token, user: {...} };
```

### 4.2 Authentication Middleware

**How it works:**

```javascript
// src/middlewares/auth.js

exports.authenticate = async (req, res, next) => {
  try {
    // 1. Extract token from header
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) throw new Error('No token provided');

    // 2. Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 3. Attach user to request
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      error: 'Unauthorized'
    });
  }
};
```

**Usage in Routes:**

```javascript
// Public route (no auth)
router.get('/projects', projectController.getProjects);

// Protected route (auth required)
router.get('/profile', authenticate, userController.getProfile);

// Admin-only route
router.delete('/users/:id', authenticate, requireAdmin, userController.deleteUser);
```

### 4.3 Authorization Strategy

**Role-Based Access Control (RBAC):**

| Role | Permissions |
|------|------------|
| **user** | - View all projects<br>- Request access<br>- Propose new projects<br>- Manage own profile |
| **admin** | - All user permissions<br>- Approve/reject access requests<br>- Approve/reject onboarding<br>- Manage all users<br>- Delete projects |

**Owner-Based Permissions:**

Project owners can:
- Update project details
- Approve access requests for their projects
- Manage project contributors

**Implementation:**

```javascript
// Check if user is admin
exports.requireAdmin = (req, res, next) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      error: 'Admin access required'
    });
  }
  next();
};

// Check if user is project owner
exports.requireProjectOwner = async (req, res, next) => {
  const projectId = req.params.id;
  const isOwner = await ProjectOwnerModel.isOwner(projectId, req.user.userId);
  
  if (!isOwner && req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      error: 'Project owner access required'
    });
  }
  next();
};
```

---

## 5. API Endpoints Reference

### 5.1 Endpoint Naming Convention

**RESTful Design:**
- **GET** `/resource` - List all
- **GET** `/resource/:id` - Get one
- **POST** `/resource` - Create
- **PUT** `/resource/:id` - Update (full)
- **PATCH** `/resource/:id` - Update (partial)
- **DELETE** `/resource/:id` - Delete

**Query Parameters:**
- Pagination: `?page=1&limit=10`
- Search: `?search=keyword`
- Filter: `?status=approved&role=admin`
- Sort: `?sortBy=createdAt&order=desc`

### 5.2 Standard Response Format

**Success Response:**
```json
{
  "success": true,
  "data": { ... },
  "message": "Operation successful",
  "pagination": {
    "currentPage": 1,
    "totalPages": 5,
    "totalItems": 47,
    "itemsPerPage": 10
  }
}
```

**Error Response:**
```json
{
  "success": false,
  "error": "Validation error",
  "details": [
    {
      "field": "email",
      "message": "Invalid email format"
    }
  ]
}
```

### 5.3 Quick Reference Table

| Endpoint | Method | Auth | Role | Description |
|----------|--------|------|------|-------------|
| `/health` | GET | ❌ | - | Health check |
| `/api/v1/users/register` | POST | ❌ | - | Register user |
| `/api/v1/users/login` | POST | ❌ | - | Login user |
| `/api/v1/users/profile` | GET | ✅ | user | Get profile |
| `/api/v1/users` | GET | ✅ | admin | List all users |
| `/api/v1/projects` | GET | ❌ | - | List projects |
| `/api/v1/projects/:id` | GET | ❌ | - | Get project |
| `/api/v1/projects` | POST | ✅ | admin | Create project |
| `/api/v1/projects/:id` | PUT | ✅ | admin/owner | Update project |
| `/api/v1/projects/search` | GET | ❌ | - | Search projects |
| `/api/v1/access-requests` | POST | ✅ | user | Request access |
| `/api/v1/access-requests/:id/approve` | PATCH | ✅ | admin/owner | Approve request |
| `/api/v1/onboarding` | POST | ✅ | user | Propose project |
| `/api/v1/onboarding/:id/review` | PATCH | ✅ | admin | Review proposal |

---

## 6. Code Organization

### 6.1 Directory Structure

```
backend/
├── src/
│   ├── config/           # Configuration files
│   │   ├── index.js      # Main config (loads from .env)
│   │   ├── database.js   # DB connection & pooling
│   │   └── migrate.js    # Database migration script
│   │
│   ├── controllers/      # Request handlers
│   │   ├── userController.js
│   │   ├── projectController.js
│   │   ├── accessRequestController.js
│   │   └── onboardingController.js
│   │
│   ├── middlewares/      # Express middleware
│   │   ├── auth.js       # Authentication & authorization
│   │   ├── errorHandler.js
│   │   └── validate.js   # Validation wrapper
│   │
│   ├── models/           # Database models
│   │   ├── UserModel.js
│   │   ├── ProjectModel.js
│   │   ├── ContributorModel.js
│   │   ├── ProjectOwnerModel.js
│   │   ├── AccessRequestModel.js
│   │   └── OnboardingRequestModel.js
│   │
│   ├── routes/           # API routes
│   │   ├── userRoutes.js
│   │   ├── projectRoutes.js
│   │   ├── accessRequestRoutes.js
│   │   └── onboardingRoutes.js
│   │
│   ├── services/         # Business logic & external APIs
│   │   └── githubService.js
│   │
│   ├── utils/            # Helper functions
│   │   ├── logger.js     # Winston logger
│   │   ├── auth.js       # JWT & password utils
│   │   └── helpers.js    # Pagination, SQL builders
│   │
│   └── app.js            # Express app setup
│
├── logs/                 # Log files (auto-generated)
├── .env                  # Environment variables
├── .env.example          # Environment template
├── index.js              # Server entry point
├── package.json          # Dependencies
├── Dockerfile            # Docker build
└── [Documentation]
    ├── API_DOCUMENTATION.md
    ├── README.md
    ├── QUICK_START.md
    ├── REVIEW_DEBUGGING_PLAN.md
    └── KNOWLEDGE_TRANSFER.md (this file)
```

### 6.2 File Naming Conventions

| Type | Convention | Example |
|------|-----------|---------|
| Models | PascalCase + Model suffix | `UserModel.js` |
| Controllers | camelCase + Controller suffix | `projectController.js` |
| Routes | camelCase + Routes suffix | `userRoutes.js` |
| Services | camelCase + Service suffix | `githubService.js` |
| Middleware | camelCase | `auth.js`, `errorHandler.js` |
| Utils | camelCase | `logger.js`, `helpers.js` |
| Config | camelCase | `database.js`, `index.js` |

### 6.3 Module Exports Pattern

**Models (Class Export):**
```javascript
// src/models/UserModel.js
class UserModel {
  static async create(userData) { ... }
  static async findById(userId) { ... }
}
module.exports = UserModel;
```

**Controllers (Object with Methods):**
```javascript
// src/controllers/userController.js
exports.register = async (req, res, next) => { ... };
exports.login = async (req, res, next) => { ... };
exports.getProfile = async (req, res, next) => { ... };
```

**Services (Object or Class):**
```javascript
// src/services/githubService.js
exports.getRepoStats = async (repoUrl) => { ... };
exports.validateRepo = async (repoUrl) => { ... };
```

**Utils (Named Exports):**
```javascript
// src/utils/helpers.js
exports.paginate = (page, limit) => { ... };
exports.formatResponse = (data) => { ... };
```

---

## 7. Key Design Patterns

### 7.1 Repository Pattern (Models)

**Purpose:** Separate data access logic from business logic

```javascript
// Model is the repository
class UserModel {
  // All database operations are encapsulated here
  static async findByEmail(email) {
    const pool = await db.getPool();
    const result = await pool.request()
      .input('email', sql.NVarChar, email)
      .query('SELECT * FROM users WHERE email = @email');
    return result.recordset[0];
  }
}

// Controller uses the repository
const user = await UserModel.findByEmail(email);
```

**Benefits:**
- Controllers don't write SQL
- Easy to mock for testing
- Database changes don't affect controllers

### 7.2 Middleware Pattern

**Chain of Responsibility:**

```javascript
// Each middleware decides to continue or stop
app.get('/protected',
  authenticate,           // Check token
  requireAdmin,          // Check role
  validate,              // Check input
  controller.handler     // Execute logic
);
```

### 7.3 Singleton Pattern (Database)

**One connection pool for entire app:**

```javascript
// src/config/database.js
let pool = null;

exports.connect = async () => {
  if (!pool) {
    pool = new sql.ConnectionPool(config);
    await pool.connect();
  }
  return pool;
};

exports.getPool = () => pool;
```

### 7.4 Factory Pattern (SQL Query Builder)

**Dynamic query generation:**

```javascript
// src/utils/helpers.js
exports.buildUpdateQuery = (table, data, idField, idValue) => {
  const fields = Object.keys(data)
    .map((key, index) => `${key} = @param${index}`)
    .join(', ');
  
  return `UPDATE ${table} SET ${fields} WHERE ${idField} = @id`;
};

// Usage
const query = buildUpdateQuery('users', { name: 'John', email: 'john@example.com' }, 'userId', 123);
// Result: "UPDATE users SET name = @param0, email = @param1 WHERE userId = @id"
```

### 7.5 Strategy Pattern (Validation)

**Different validation strategies for different routes:**

```javascript
// User registration validation
const registerValidation = [
  body('name').trim().notEmpty().isLength({ min: 2, max: 255 }),
  body('email').isEmail().normalizeEmail(),
  body('gitUsername').optional().trim().isLength({ max: 255 })
];

// Project creation validation
const projectValidation = [
  body('title').trim().notEmpty().isLength({ min: 3, max: 255 }),
  body('repoUrl').isURL().contains('github.com'),
  body('techStack').trim().notEmpty()
];

// Apply different strategies
router.post('/register', registerValidation, validate, controller.register);
router.post('/projects', projectValidation, validate, controller.create);
```

---

## 8. Error Handling Strategy

### 8.1 Error Hierarchy

```
Error
  ├── ValidationError (400)
  ├── AuthenticationError (401)
  ├── AuthorizationError (403)
  ├── NotFoundError (404)
  ├── ConflictError (409)
  ├── DatabaseError (500)
  └── ExternalAPIError (502)
```

### 8.2 Centralized Error Handler

```javascript
// src/middlewares/errorHandler.js
module.exports = (err, req, res, next) => {
  // Log error
  logger.error(`${err.status || 500} - ${err.message} - ${req.originalUrl} - ${req.method}`);

  // Determine error type
  let statusCode = err.status || 500;
  let message = err.message || 'Internal Server Error';

  // Handle specific errors
  if (err.name === 'ValidationError') statusCode = 400;
  if (err.name === 'JsonWebTokenError') statusCode = 401;
  if (err.code === 'EREQUEST') statusCode = 500; // SQL error

  // Send response
  res.status(statusCode).json({
    success: false,
    error: message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};
```

### 8.3 Try-Catch Pattern in Controllers

```javascript
exports.getProject = async (req, res, next) => {
  try {
    const { id } = req.params;
    
    // Business logic
    const project = await ProjectModel.findById(id);
    
    if (!project) {
      const error = new Error('Project not found');
      error.status = 404;
      throw error;
    }

    res.json({
      success: true,
      data: project
    });
  } catch (error) {
    next(error); // Pass to error handler
  }
};
```

### 8.4 Async Error Wrapper (Alternative)

**Cleaner syntax without try-catch:**

```javascript
// utils/asyncHandler.js
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

// Usage
exports.getProject = asyncHandler(async (req, res) => {
  const project = await ProjectModel.findById(req.params.id);
  
  if (!project) {
    throw new NotFoundError('Project not found');
  }

  res.json({ success: true, data: project });
});
```

---

## 9. Security Implementation

### 9.1 Security Layers

```
┌────────────────────────────────────────┐
│  1. Network Layer (HTTPS, Firewall)   │
├────────────────────────────────────────┤
│  2. HTTP Headers (Helmet)             │
├────────────────────────────────────────┤
│  3. CORS (Origin Validation)          │
├────────────────────────────────────────┤
│  4. Rate Limiting (DDoS Protection)   │
├────────────────────────────────────────┤
│  5. Input Validation (XSS, Injection) │
├────────────────────────────────────────┤
│  6. Authentication (JWT)              │
├────────────────────────────────────────┤
│  7. Authorization (RBAC)              │
├────────────────────────────────────────┤
│  8. SQL Injection (Parameterized)     │
└────────────────────────────────────────┘
```

### 9.2 Helmet Configuration

```javascript
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"]
    }
  },
  hsts: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  }
}));
```

### 9.3 CORS Configuration

```javascript
const corsOptions = {
  origin: function (origin, callback) {
    const allowedOrigins = process.env.ALLOWED_ORIGINS.split(',');
    
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  optionsSuccessStatus: 200
};

app.use(cors(corsOptions));
```

### 9.4 SQL Injection Prevention

**ALWAYS use parameterized queries:**

```javascript
// ❌ VULNERABLE (Never do this!)
const query = `SELECT * FROM users WHERE email = '${email}'`;

// ✅ SAFE (Always do this)
const result = await pool.request()
  .input('email', sql.NVarChar, email)
  .query('SELECT * FROM users WHERE email = @email');
```

### 9.5 XSS Prevention

**Sanitize user input:**

```javascript
const { body, validationResult } = require('express-validator');

// Validation chain
[
  body('title')
    .trim()                    // Remove whitespace
    .escape()                  // Escape HTML chars
    .notEmpty()
    .isLength({ max: 255 })
]
```

### 9.6 Rate Limiting

```javascript
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,  // 15 minutes
  max: 100,                   // 100 requests per window
  message: 'Too many requests, please try again later',
  standardHeaders: true,
  legacyHeaders: false
});

app.use('/api/', limiter);
```

### 9.7 Environment Variables

**Never commit secrets:**

```bash
# .gitignore
.env
.env.local
.env.production

# .env.example (commit this)
JWT_SECRET=your-secret-here
DB_PASSWORD=your-password-here
```

---

## 10. External Integrations

### 10.1 GitHub API Integration

**Purpose:** Fetch repository statistics and validate URLs

**Authentication:**
```javascript
const axios = require('axios');

const githubAPI = axios.create({
  baseURL: 'https://api.github.com',
  headers: {
    'Authorization': `Bearer ${process.env.GITHUB_TOKEN}`,
    'Accept': 'application/vnd.github.v3+json'
  }
});
```

**Rate Limits:**
- **Without token:** 60 requests/hour
- **With token:** 5,000 requests/hour
- **Always use a token in production**

**Endpoints Used:**

```javascript
// 1. Get repository stats
GET https://api.github.com/repos/{owner}/{repo}

// Response:
{
  "stargazers_count": 123,
  "forks_count": 45,
  "open_issues_count": 12,
  "updated_at": "2025-10-31T12:00:00Z"
}

// 2. Validate repository exists
HEAD https://api.github.com/repos/{owner}/{repo}
// Returns 200 if exists, 404 if not
```

**Error Handling:**

```javascript
exports.getRepoStats = async (repoUrl) => {
  try {
    const { owner, repo } = parseGitHubUrl(repoUrl);
    const response = await githubAPI.get(`/repos/${owner}/${repo}`);
    
    return {
      stars: response.data.stargazers_count,
      forks: response.data.forks_count,
      openIssues: response.data.open_issues_count,
      lastUpdated: response.data.updated_at
    };
  } catch (error) {
    if (error.response?.status === 404) {
      throw new Error('Repository not found');
    }
    if (error.response?.status === 403) {
      throw new Error('GitHub API rate limit exceeded');
    }
    throw new Error('Failed to fetch repository stats');
  }
};
```

### 10.2 Email Service (Future)

**Placeholder for email notifications:**

```javascript
// src/services/emailService.js
exports.sendAccessApprovalEmail = async (user, project) => {
  // TODO: Integrate with SendGrid, AWS SES, or similar
  logger.info(`Email would be sent to ${user.email} for project ${project.title}`);
};
```

**Configuration ready:**
```env
EMAIL_SERVICE=sendgrid
EMAIL_API_KEY=your-key
EMAIL_FROM=noreply@innersource.com
```

---

## 11. Development Workflow

### 11.1 Setting Up Local Environment

**Prerequisites:**
- Node.js 18+
- Azure SQL Database access
- GitHub personal access token
- Git

**Setup Steps:**

```bash
# 1. Clone repository
git clone <repo-url>
cd innersource-portal/backend

# 2. Install dependencies
npm install

# 3. Configure environment
cp .env.example .env
nano .env  # Edit with your values

# 4. Run database migration
npm run migrate

# 5. Start development server
npm run dev
```

### 11.2 Development Commands

```bash
# Start with hot-reload (nodemon)
npm run dev

# Start production mode
npm start

# Run database migration
npm run migrate

# Run tests (when implemented)
npm test

# Check for security vulnerabilities
npm audit

# Fix vulnerabilities
npm audit fix

# Update dependencies
npm update

# Check code style (if linter configured)
npm run lint
```

### 11.3 Git Workflow

**Branch Strategy:**

```
main (production)
  ├── develop (staging)
  │    ├── feature/user-authentication
  │    ├── feature/project-search
  │    ├── bugfix/jwt-expiration
  │    └── hotfix/db-connection
```

**Commit Convention:**

```bash
# Format: type(scope): message

git commit -m "feat(auth): add JWT refresh token"
git commit -m "fix(db): resolve connection pool leak"
git commit -m "docs(api): update endpoint documentation"
git commit -m "refactor(models): optimize query performance"
git commit -m "test(users): add registration tests"
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation
- `refactor`: Code restructuring
- `test`: Testing
- `chore`: Maintenance

### 11.4 Code Review Checklist

Before submitting PR:

- [ ] Code follows project structure
- [ ] All endpoints have validation
- [ ] Error handling implemented
- [ ] SQL queries are parameterized
- [ ] Authentication/authorization added
- [ ] Logging added for important operations
- [ ] Environment variables documented in .env.example
- [ ] API documentation updated
- [ ] No sensitive data in code
- [ ] Tests pass (when implemented)
- [ ] Code is commented where necessary

---

## 12. Deployment Guide

### 12.1 Production Checklist

**Before deploying:**

- [ ] Set `NODE_ENV=production`
- [ ] Use strong JWT_SECRET (32+ characters)
- [ ] Enable HTTPS
- [ ] Configure CORS for production domain
- [ ] Set up database backup strategy
- [ ] Configure logging aggregation
- [ ] Set up monitoring (Application Insights, New Relic)
- [ ] Configure rate limiting
- [ ] Review firewall rules
- [ ] Set up CI/CD pipeline
- [ ] Test disaster recovery plan

### 12.2 Docker Deployment

**Build and run:**

```bash
# Build image
docker build -t innersource-backend:latest .

# Run container
docker run -d \
  -p 5000:5000 \
  --env-file .env \
  --name innersource-api \
  innersource-backend:latest

# View logs
docker logs -f innersource-api

# Stop container
docker stop innersource-api

# Remove container
docker rm innersource-api
```

**Docker Compose (with database):**

```yaml
version: '3.8'
services:
  api:
    build: ./backend
    ports:
      - "5000:5000"
    environment:
      - NODE_ENV=production
      - DB_SERVER=db
      - DB_NAME=innersource_portal
    depends_on:
      - db
  
  db:
    image: mcr.microsoft.com/mssql/server:2022-latest
    environment:
      - ACCEPT_EULA=Y
      - SA_PASSWORD=YourStrong@Passw0rd
    ports:
      - "1433:1433"
```

### 12.3 Azure App Service Deployment

**Using Azure CLI:**

```bash
# 1. Login to Azure
az login

# 2. Create resource group
az group create --name innersource-rg --location eastus

# 3. Create App Service plan
az appservice plan create \
  --name innersource-plan \
  --resource-group innersource-rg \
  --sku B1 \
  --is-linux

# 4. Create web app
az webapp create \
  --name innersource-api \
  --resource-group innersource-rg \
  --plan innersource-plan \
  --runtime "NODE|18-lts"

# 5. Configure environment variables
az webapp config appsettings set \
  --name innersource-api \
  --resource-group innersource-rg \
  --settings \
    NODE_ENV=production \
    JWT_SECRET=$JWT_SECRET \
    DB_SERVER=$DB_SERVER \
    DB_NAME=$DB_NAME

# 6. Deploy code
az webapp deployment source config-zip \
  --name innersource-api \
  --resource-group innersource-rg \
  --src backend.zip

# 7. View logs
az webapp log tail --name innersource-api --resource-group innersource-rg
```

### 12.4 Environment-Specific Configuration

**Development:**
```env
NODE_ENV=development
LOG_LEVEL=debug
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173
```

**Staging:**
```env
NODE_ENV=staging
LOG_LEVEL=info
ALLOWED_ORIGINS=https://staging.innersource.com
```

**Production:**
```env
NODE_ENV=production
LOG_LEVEL=error
ALLOWED_ORIGINS=https://innersource.com
```

### 12.5 Health Checks & Monitoring

**Liveness Probe:**
```bash
# Kubernetes/Docker health check
GET http://localhost:5000/health

# Expected: 200 OK
```

**Readiness Probe:**
```bash
# Check database connection
GET http://localhost:5000/health/ready

# Returns 200 if DB connected, 503 if not
```

**Application Insights (Azure):**

```javascript
const appInsights = require('applicationinsights');

if (process.env.APPLICATIONINSIGHTS_CONNECTION_STRING) {
  appInsights.setup()
    .setAutoDependencyCorrelation(true)
    .setAutoCollectRequests(true)
    .setAutoCollectPerformance(true)
    .setAutoCollectExceptions(true)
    .start();
}
```

---

## 13. Troubleshooting Guide

### 13.1 Common Issues

#### Issue: "Database connection failed"

**Symptoms:**
```
Error: Failed to connect to database
ECONNREFUSED 1433
```

**Solutions:**
1. Check Azure SQL firewall allows your IP
2. Verify credentials in `.env`
3. Ensure `DB_ENCRYPT=true` for Azure
4. Test connection: `telnet <server> 1433`

**Debug:**
```javascript
// Test connection
node -e "
const db = require('./src/config/database');
db.connect()
  .then(() => console.log('Connected!'))
  .catch(err => console.error('Error:', err));
"
```

#### Issue: "JWT token invalid"

**Symptoms:**
```json
{
  "success": false,
  "error": "Unauthorized"
}
```

**Solutions:**
1. Check JWT_SECRET is set and matches
2. Verify token hasn't expired
3. Check token format: `Bearer <token>`
4. Decode token to inspect: jwt.io

**Debug:**
```bash
# Decode token (without verifying)
node -e "
const jwt = require('jsonwebtoken');
const token = 'your-token-here';
console.log(jwt.decode(token));
"
```

#### Issue: "Rate limit exceeded"

**Symptoms:**
```json
{
  "success": false,
  "error": "Too many requests"
}
```

**Solutions:**
1. Wait for rate limit window to reset (15 min)
2. Adjust rate limit in production
3. Implement user-specific rate limiting
4. Use Redis for distributed rate limiting

#### Issue: "GitHub API rate limit"

**Symptoms:**
```
Error: GitHub API rate limit exceeded
```

**Solutions:**
1. Ensure GITHUB_TOKEN is set
2. Check token hasn't expired
3. Implement caching for repo stats
4. Use webhooks instead of polling

**Check rate limit:**
```bash
curl -H "Authorization: Bearer $GITHUB_TOKEN" \
  https://api.github.com/rate_limit
```

### 13.2 Debugging Tools

**Enable query logging:**
```javascript
// src/config/database.js
pool.on('debug', (msg) => {
  logger.debug('SQL Debug:', msg);
});
```

**Log all requests:**
```javascript
// app.js
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.url}`, {
    body: req.body,
    query: req.query,
    params: req.params
  });
  next();
});
```

**SQL Profiler (Azure SQL):**
```sql
-- View recent queries
SELECT TOP 100
  creation_time,
  last_execution_time,
  total_worker_time,
  execution_count,
  SUBSTRING(text, 1, 200) AS query_text
FROM sys.dm_exec_query_stats AS qs
CROSS APPLY sys.dm_exec_sql_text(qs.sql_handle) AS st
ORDER BY last_execution_time DESC;
```

### 13.3 Performance Issues

**Slow queries:**
1. Check database indexes
2. Review query execution plans
3. Optimize N+1 queries
4. Implement caching (Redis)
5. Use database query logging

**High memory usage:**
1. Check for memory leaks (heap dumps)
2. Review connection pool size
3. Implement pagination
4. Clear unused connections

**High CPU usage:**
1. Profile application (node --inspect)
2. Review algorithmic complexity
3. Implement worker threads for heavy tasks
4. Use clustering (PM2)

---

## 14. Best Practices

### 14.1 Code Quality

**1. Keep functions small and focused:**
```javascript
// ❌ Bad: One function does too much
async function handleUserRegistration(req, res) {
  // Validate input
  // Check if user exists
  // Hash password
  // Create user
  // Generate token
  // Send email
  // Log activity
  // Return response
}

// ✅ Good: Separate concerns
async function register(req, res, next) {
  try {
    const validatedData = validateInput(req.body);
    await checkUserExists(validatedData.email);
    const user = await UserModel.create(validatedData);
    const token = generateToken(user);
    await sendWelcomeEmail(user);
    logActivity('user_registered', user.userId);
    return formatResponse(res, { user, token });
  } catch (error) {
    next(error);
  }
}
```

**2. Use meaningful variable names:**
```javascript
// ❌ Bad
const d = new Date();
const u = await getU(id);
const arr = data.map(x => x.id);

// ✅ Good
const currentDate = new Date();
const user = await getUser(userId);
const projectIds = projects.map(project => project.id);
```

**3. Add comments for complex logic:**
```javascript
// ✅ Good: Explain WHY, not WHAT
// Calculate trending score using engagement metrics
// Formula: (stars * 0.5) + (forks * 0.3) + (recent_activity * 0.2)
const trendingScore = (project.stars * 0.5) + 
                      (project.forks * 0.3) + 
                      (recentCommits * 0.2);
```

### 14.2 Database Best Practices

**1. Always use parameterized queries:**
```javascript
// ✅ Always
const result = await pool.request()
  .input('userId', sql.Int, userId)
  .query('SELECT * FROM users WHERE userId = @userId');
```

**2. Use transactions for related operations:**
```javascript
const transaction = new sql.Transaction(pool);
try {
  await transaction.begin();
  
  // Create project
  const request1 = new sql.Request(transaction);
  const project = await request1.query('INSERT INTO projects...');
  
  // Add owner
  const request2 = new sql.Request(transaction);
  await request2.query('INSERT INTO project_owners...');
  
  await transaction.commit();
} catch (error) {
  await transaction.rollback();
  throw error;
}
```

**3. Implement proper indexing:**
```sql
-- Index frequently queried columns
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_projects_created ON projects(createdAt DESC);
```

### 14.3 API Design Best Practices

**1. Version your APIs:**
```javascript
// ✅ Good: API versioning
app.use('/api/v1/users', userRoutes);
app.use('/api/v2/users', userRoutesV2);
```

**2. Return consistent responses:**
```javascript
// ✅ Always use same structure
{
  "success": true/false,
  "data": {...},
  "error": "...",
  "pagination": {...}
}
```

**3. Use appropriate HTTP status codes:**
```javascript
// 200: Success
// 201: Created
// 400: Bad Request (validation)
// 401: Unauthorized (no/invalid token)
// 403: Forbidden (no permission)
// 404: Not Found
// 409: Conflict (duplicate)
// 500: Server Error
```

### 14.4 Security Best Practices

**1. Never log sensitive data:**
```javascript
// ❌ Bad
logger.info('User logged in', { email, password });

// ✅ Good
logger.info('User logged in', { email, userId });
```

**2. Validate all input:**
```javascript
// ✅ Always validate
router.post('/projects',
  [
    body('title').trim().notEmpty().isLength({ max: 255 }),
    body('repoUrl').isURL(),
    body('techStack').notEmpty()
  ],
  validate,
  controller.create
);
```

**3. Use environment variables for secrets:**
```javascript
// ❌ Never hardcode
const secret = 'my-super-secret-key';

// ✅ Use environment variables
const secret = process.env.JWT_SECRET;
```

---

## 15. Future Enhancements

### 15.1 Short-term (1-3 months)

**1. Unit Testing:**
```javascript
// tests/unit/models/UserModel.test.js
describe('UserModel', () => {
  it('should create a new user', async () => {
    const userData = {
      name: 'Test User',
      email: 'test@example.com',
      gitUsername: 'testuser'
    };
    const user = await UserModel.create(userData);
    expect(user).toHaveProperty('userId');
    expect(user.email).toBe('test@example.com');
  });
});
```

**2. Email Notifications:**
- Welcome email on registration
- Access request approval/rejection
- Onboarding status updates
- Weekly digest of trending projects

**3. Caching Layer (Redis):**
```javascript
// Cache trending projects for 1 hour
const cached = await redis.get('trending_projects');
if (cached) return JSON.parse(cached);

const projects = await ProjectModel.getTrending();
await redis.setex('trending_projects', 3600, JSON.stringify(projects));
```

### 15.2 Medium-term (3-6 months)

**1. Advanced Search:**
- Elasticsearch integration
- Faceted search (filters)
- Auto-complete suggestions
- Search analytics

**2. Webhooks:**
- GitHub webhook integration
- Auto-sync on push events
- Real-time stats updates

**3. Analytics Dashboard:**
- User activity tracking
- Project engagement metrics
- Popular technologies
- Growth trends

### 15.3 Long-term (6-12 months)

**1. Microservices Architecture:**
```
┌────────────┐  ┌────────────┐  ┌────────────┐
│   User     │  │  Project   │  │  GitHub    │
│  Service   │  │  Service   │  │  Service   │
└─────┬──────┘  └─────┬──────┘  └─────┬──────┘
      │               │               │
      └───────────────┴───────────────┘
                      │
              ┌───────▼───────┐
              │  API Gateway  │
              └───────────────┘
```

**2. Real-time Features:**
- WebSocket for live updates
- Real-time collaboration
- Live chat support

**3. Machine Learning:**
- Project recommendations
- Skill matching
- Trending prediction
- Automated categorization

### 15.4 Technical Debt

**Items to address:**

1. **Replace email-based auth with OAuth:**
   - GitHub OAuth
   - Azure AD integration
   - Multi-factor authentication

2. **Implement comprehensive logging:**
   - Structured logging (JSON)
   - Log aggregation (ELK stack)
   - Error tracking (Sentry)

3. **Add API documentation tools:**
   - Swagger/OpenAPI
   - Interactive API explorer
   - Auto-generate client SDKs

4. **Improve test coverage:**
   - Unit tests (80%+ coverage)
   - Integration tests
   - E2E tests
   - Performance tests

---

## 16. Appendix

### 16.1 Environment Variables Reference

See `.env.example` for complete list. Key variables:

| Variable | Type | Required | Description |
|----------|------|----------|-------------|
| `NODE_ENV` | string | Yes | Environment (development/production) |
| `PORT` | number | Yes | Server port (default: 5000) |
| `DB_SERVER` | string | Yes | Azure SQL server |
| `DB_NAME` | string | Yes | Database name |
| `DB_USER` | string | Yes | Database username |
| `DB_PASSWORD` | string | Yes | Database password |
| `JWT_SECRET` | string | Yes | JWT signing key (32+ chars) |
| `JWT_EXPIRE` | string | Yes | Token expiration (e.g., "7d") |
| `GITHUB_TOKEN` | string | No | GitHub personal access token |
| `ALLOWED_ORIGINS` | string | Yes | CORS origins (comma-separated) |
| `LOG_LEVEL` | string | No | Logging level (debug/info/error) |

### 16.2 Useful SQL Queries

**User statistics:**
```sql
SELECT 
  role,
  COUNT(*) as count
FROM users
GROUP BY role;
```

**Most popular projects:**
```sql
SELECT TOP 10
  title,
  stars,
  forks,
  (SELECT COUNT(*) FROM contributors WHERE projectId = p.projectId) as contributor_count
FROM projects p
ORDER BY stars DESC;
```

**Pending requests:**
```sql
SELECT 
  ar.requestId,
  u.name as requester,
  p.title as project,
  ar.requestedDate
FROM access_requests ar
JOIN users u ON ar.userId = u.userId
JOIN projects p ON ar.projectId = p.projectId
WHERE ar.status = 'pending'
ORDER BY ar.requestedDate DESC;
```

### 16.3 Useful Links

- **Node.js Documentation:** https://nodejs.org/docs/
- **Express.js Guide:** https://expressjs.com/
- **Azure SQL Documentation:** https://docs.microsoft.com/azure/sql-database/
- **GitHub API Reference:** https://docs.github.com/rest
- **JWT.io:** https://jwt.io/
- **Winston Logger:** https://github.com/winstonjs/winston
- **express-validator:** https://express-validator.github.io/

---

## Summary

This Knowledge Transfer document provides comprehensive coverage of:

✅ **System Architecture** - Understanding the overall design  
✅ **Database Design** - Tables, relationships, and queries  
✅ **Authentication** - JWT implementation and security  
✅ **API Design** - RESTful patterns and best practices  
✅ **Code Organization** - File structure and naming conventions  
✅ **Design Patterns** - Repository, Singleton, Middleware  
✅ **Error Handling** - Centralized error management  
✅ **Security** - Multiple layers of protection  
✅ **External APIs** - GitHub integration  
✅ **Development** - Workflow and tools  
✅ **Deployment** - Docker and Azure  
✅ **Troubleshooting** - Common issues and solutions  
✅ **Best Practices** - Code quality and standards  
✅ **Future Plans** - Roadmap for enhancements  

**For new developers:**
1. Start with QUICK_START.md to set up your environment
2. Read this document to understand the architecture
3. Review API_DOCUMENTATION.md for endpoint details
4. Use REVIEW_DEBUGGING_PLAN.md for testing

**Questions or issues?** Refer to the troubleshooting section or review the codebase comments.

---

**Document Maintained By:** Development Team  
**Next Review Date:** January 31, 2026
