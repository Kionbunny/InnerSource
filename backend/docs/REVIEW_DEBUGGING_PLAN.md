# Backend Review & Debugging Plan

Role: You are a senior backend developer and Python microservice expert.
Task: Build a MetaSync Service in Python that syncs GitHub repository metadata and contributor commit stats into an Azure SQL (T-SQL) database.

🎯 Objective
Develop a Python service called metasync that:
Fetches repository URLs from an internal REST API (GET /api/v1/projects).
Calls GitHub APIs (supports both github.com and github01.hclpnp.com domains) to collect:
Repository-level metadata
(stars_count, forks_count, commit_count, open_issues_count, open_pull_request_count, subs_count)
Contributor-level metadata
(commit_count, last_commit_date)
Updates corresponding tables in Azure SQL:
projects → update overall repo metadata
project_contributors → update per-contributor commit stats (using project_id foreign key)

Database Details :
projects table Fields to update:
stars_count
forks_count
commit_count
open_issues_count
open_pull_request_count
subs_count
project_contributors table
CREATE TABLE [dbo].[project_contributors] (
    [contributor_id]    INT IDENTITY (1, 1) PRIMARY KEY,
    [project_id]        BIGINT NOT NULL,
    [user_id]           INT NOT NULL,
    [contribution_role] NVARCHAR(100),
    [commit_count]      INT DEFAULT(0),
    [last_commit_date]  DATETIME2(7),
    [active_status]     BIT DEFAULT(1),
    [created_at]        DATETIME2(7) DEFAULT (sysutcdatetime()),
    [updated_at]        DATETIME2(7) DEFAULT (sysutcdatetime()),
    FOREIGN KEY ([project_id]) REFERENCES [dbo].[projects]([project_id]) ON DELETE CASCADE,
    FOREIGN KEY ([user_id]) REFERENCES [dbo].[users]([user_id]) ON DELETE CASCADE,
    CONSTRAINT [UQ_project_contributors_project_user] UNIQUE NONCLUSTERED ([project_id], [user_id])
);

Update fields:
commit_count
last_commit_date
updated_at

## 📋 Implementation Review Checklist

### Phase 1: Code Structure & Architecture Review

#### 1.1 File Organization ✓
- [x] All files follow consistent naming conventions
- [x] Proper separation of concerns (Models, Controllers, Routes)
- [x] Configuration centralized in `config/` directory
- [x] Utilities properly organized
- [ ] **Action**: Review folder structure matches project requirements

#### 1.2 Code Quality
- [ ] Check all async/await implementations
- [ ] Verify error handling in all controllers
- [ ] Ensure consistent code formatting
- [ ] Review SQL injection prevention (parameterized queries)
- [ ] Check for security vulnerabilities

**Review Commands:**
```bash
# Check for unused dependencies
npm install -g depcheck
depcheck

# Check for security vulnerabilities
npm audit

# Fix auto-fixable issues
npm audit fix
```

---

### Phase 2: Configuration & Environment Review

#### 2.1 Environment Variables
- [ ] Verify all required env vars in `.env.example`
- [ ] Test with missing environment variables
- [ ] Validate database connection string format
- [ ] Check JWT secret strength requirements

**Test Steps:**
```bash
# 1. Create .env file
cp .env.example .env

# 2. Fill in actual values
# Edit .env with your credentials

# 3. Test configuration loading
node -e "require('dotenv').config(); console.log('Config loaded:', require('./src/config'))"
```

#### 2.2 Database Configuration
- [ ] Test database connection
- [ ] Verify connection pool settings
- [ ] Check timeout configurations
- [ ] Test connection recovery on failure

**Test Commands:**
```bash
# Test database connection
node -e "
const db = require('./src/config/database');
db.connect()
  .then(() => console.log('✓ Database connected'))
  .catch(err => console.error('✗ Connection failed:', err.message));
"
```

---

### Phase 3: Database Layer Review

#### 3.1 Schema Validation
- [ ] Run migration script
- [ ] Verify all tables created successfully
- [ ] Check indexes are created
- [ ] Validate foreign key constraints
- [ ] Test full-text search catalog

**Migration Test:**
```bash
# Run migration
npm run migrate

# Verify tables (in Azure SQL)
# Connect to database and run:
SELECT TABLE_NAME 
FROM INFORMATION_SCHEMA.TABLES 
WHERE TABLE_TYPE = 'BASE TABLE'
ORDER BY TABLE_NAME;
```

#### 3.2 Model Testing
**Test each model individually:**

```javascript
// Test UserModel
const UserModel = require('./src/models/UserModel');

async function testUserModel() {
  try {
    // Test create
    const user = await UserModel.create({
      name: 'Test User',
      email: 'test@example.com',
      gitUsername: 'testuser',
      role: 'user'
    });
    console.log('✓ User created:', user.user_id);
    
    // Test findById
    const found = await UserModel.findById(user.user_id);
    console.log('✓ User found:', found.email);
    
    // Test findByEmail
    const byEmail = await UserModel.findByEmail('test@example.com');
    console.log('✓ User found by email:', byEmail.name);
    
    // Test update
    const updated = await UserModel.update(user.user_id, { name: 'Updated Name' });
    console.log('✓ User updated:', updated.name);
    
    // Test list
    const { data, total } = await UserModel.list(1, 10);
    console.log('✓ Users listed:', total, 'total');
    
    // Cleanup
    await UserModel.delete(user.user_id);
    console.log('✓ User deleted');
    
  } catch (error) {
    console.error('✗ UserModel test failed:', error.message);
  }
}

testUserModel();
```

Create similar tests for:
- [ ] ProjectModel
- [ ] AccessRequestModel
- [ ] OnboardingRequestModel
- [ ] ContributorModel
- [ ] ProjectOwnerModel

---

### Phase 4: API Endpoints Testing

#### 4.1 Authentication Flow
**Test Sequence:**

```bash
# 1. Register a user
curl -X POST http://localhost:5000/api/v1/users/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "gitUsername": "testuser"
  }'

# Expected: 201 Created with user data

# 2. Login
curl -X POST http://localhost:5000/api/v1/users/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com"
  }'

# Expected: 200 OK with accessToken and refreshToken
# Save the token for next requests

# 3. Get profile (with token)
TOKEN="your_access_token_here"
curl http://localhost:5000/api/v1/users/profile \
  -H "Authorization: Bearer $TOKEN"

# Expected: 200 OK with user profile
```

**Checklist:**
- [ ] User registration works
- [ ] Duplicate email is rejected
- [ ] Login returns valid JWT tokens
- [ ] Profile endpoint requires authentication
- [ ] Invalid token returns 401
- [ ] Expired token returns 401

#### 4.2 Projects API
```bash
# 1. List projects (public)
curl http://localhost:5000/api/v1/projects

# 2. Search projects
curl "http://localhost:5000/api/v1/projects/search?q=react"

# 3. Get trending projects
curl http://localhost:5000/api/v1/projects/trending

# 4. Create project (admin only)
curl -X POST http://localhost:5000/api/v1/projects \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Test Project",
    "about": "Test description",
    "repoUrl": "https://github.com/test/repo",
    "techStack": "Node.js, React",
    "ownerUserIds": [1]
  }'

# 5. Get project by ID
curl http://localhost:5000/api/v1/projects/1

# 6. Update project (admin only)
curl -X PUT http://localhost:5000/api/v1/projects/1 \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Updated Title"
  }'

# 7. Sync GitHub stats
curl -X POST http://localhost:5000/api/v1/projects/1/sync \
  -H "Authorization: Bearer $ADMIN_TOKEN"
```

**Checklist:**
- [ ] Pagination works correctly
- [ ] Filtering by search, sourceHost, techStack works
- [ ] Sorting by different fields works
- [ ] Full-text search returns relevant results
- [ ] GitHub sync updates project stats
- [ ] Admin-only endpoints reject regular users
- [ ] Project creation adds owners correctly

#### 4.3 Access Requests API
```bash
# 1. Create access request (authenticated)
curl -X POST http://localhost:5000/api/v1/access-requests \
  -H "Authorization: Bearer $USER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "projectId": 1,
    "requestType": "contribute",
    "remarks": "I want to contribute"
  }'

# 2. Get user's requests
curl http://localhost:5000/api/v1/access-requests/me \
  -H "Authorization: Bearer $USER_TOKEN"

# 3. List all requests (admin)
curl http://localhost:5000/api/v1/access-requests \
  -H "Authorization: Bearer $ADMIN_TOKEN"

# 4. Approve request (admin)
curl -X POST http://localhost:5000/api/v1/access-requests/1/approve \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "remarks": "Approved"
  }'
```

**Checklist:**
- [ ] Cannot create duplicate pending requests
- [ ] Request type validation works (contribute/use)
- [ ] Approval adds user as contributor
- [ ] Status transitions work correctly
- [ ] Only admin/owner can approve
- [ ] Email notifications sent (if implemented)

#### 4.4 Onboarding API
```bash
# 1. Submit onboarding request
curl -X POST http://localhost:5000/api/v1/onboarding \
  -H "Authorization: Bearer $USER_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "projectTitle": "New Project",
    "projectSourceHost": "GitHub",
    "projectRepoUrl": "https://github.com/org/new-repo",
    "projectDefaultBranch": "main",
    "about": "Description",
    "techStack": "Python, Django",
    "ownerGitIds": "user1, user2"
  }'

# 2. Approve and create project (admin)
curl -X POST http://localhost:5000/api/v1/onboarding/1/approve \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "adminRemarks": "Approved"
  }'
```

**Checklist:**
- [ ] GitHub repository validation works
- [ ] Private repos are rejected
- [ ] Project creation on approval works
- [ ] Owners are added automatically
- [ ] GitHub stats sync on new project
- [ ] Duplicate repo URLs handled

---

### Phase 5: Error Handling & Edge Cases

#### 5.1 Validation Errors
Test invalid inputs:

```bash
# Missing required fields
curl -X POST http://localhost:5000/api/v1/users/register \
  -H "Content-Type: application/json" \
  -d '{}'

# Invalid email format
curl -X POST http://localhost:5000/api/v1/users/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test",
    "email": "invalid-email"
  }'

# Invalid enum values
curl -X POST http://localhost:5000/api/v1/access-requests \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "projectId": 1,
    "requestType": "invalid_type"
  }'
```

**Expected:** 400 Bad Request with validation errors

#### 5.2 Authorization Errors
```bash
# Access admin endpoint as regular user
curl http://localhost:5000/api/v1/users \
  -H "Authorization: Bearer $USER_TOKEN"

# Expected: 403 Forbidden

# Access without token
curl http://localhost:5000/api/v1/users/profile

# Expected: 401 Unauthorized
```

#### 5.3 Not Found Errors
```bash
# Non-existent resource
curl http://localhost:5000/api/v1/projects/99999

# Expected: 404 Not Found

# Non-existent route
curl http://localhost:5000/api/v1/invalid-route

# Expected: 404 Not Found
```

#### 5.4 Database Errors
Test scenarios:
- [ ] Connection timeout
- [ ] Duplicate key violations
- [ ] Foreign key constraint violations
- [ ] Transaction rollbacks
- [ ] Connection pool exhaustion

---

### Phase 6: Performance & Load Testing

#### 6.1 Database Query Performance
```javascript
// Add timing to database queries
const startTime = Date.now();
const result = await ProjectModel.list(1, 100);
const endTime = Date.now();
console.log(`Query took ${endTime - startTime}ms`);
```

**Checklist:**
- [ ] All list queries use proper indexes
- [ ] Pagination doesn't load all records
- [ ] Full-text search is performant
- [ ] Connection pooling works correctly

#### 6.2 Rate Limiting
```bash
# Send multiple requests rapidly
for i in {1..110}; do
  curl http://localhost:5000/api/v1/projects &
done
wait

# Expected: Some requests should return 429 Too Many Requests
```

#### 6.3 Concurrent Requests
```bash
# Test concurrent user creation
for i in {1..10}; do
  curl -X POST http://localhost:5000/api/v1/users/register \
    -H "Content-Type: application/json" \
    -d "{\"name\":\"User$i\",\"email\":\"user$i@test.com\"}" &
done
wait
```

---

### Phase 7: Integration Testing

#### 7.1 Complete User Journey Test
```javascript
// test/integration/userJourney.test.js
const axios = require('axios');
const BASE_URL = 'http://localhost:5000/api/v1';

async function testCompleteJourney() {
  let userToken, adminToken;
  
  // 1. Register user
  const register = await axios.post(`${BASE_URL}/users/register`, {
    name: 'Journey User',
    email: 'journey@test.com',
    gitUsername: 'journeyuser'
  });
  console.log('✓ User registered');
  
  // 2. Login
  const login = await axios.post(`${BASE_URL}/users/login`, {
    email: 'journey@test.com'
  });
  userToken = login.data.data.accessToken;
  console.log('✓ User logged in');
  
  // 3. View projects (public)
  const projects = await axios.get(`${BASE_URL}/projects`);
  console.log('✓ Projects listed:', projects.data.data.length);
  
  // 4. Request access to project
  const accessReq = await axios.post(
    `${BASE_URL}/access-requests`,
    {
      projectId: 1,
      requestType: 'contribute',
      remarks: 'I want to help'
    },
    { headers: { Authorization: `Bearer ${userToken}` } }
  );
  console.log('✓ Access request created');
  
  // 5. Submit onboarding request
  const onboarding = await axios.post(
    `${BASE_URL}/onboarding`,
    {
      projectTitle: 'My New Project',
      projectSourceHost: 'GitHub',
      projectRepoUrl: 'https://github.com/user/repo',
      about: 'Description',
      techStack: 'Node.js'
    },
    { headers: { Authorization: `Bearer ${userToken}` } }
  );
  console.log('✓ Onboarding request submitted');
  
  // 6. Admin approves (requires admin token)
  // This would be tested separately with admin credentials
  
  console.log('✓ Complete user journey successful');
}

testCompleteJourney().catch(console.error);
```

---

## 🐛 Debugging Approach

### Step 1: Enable Debug Logging

Add to `.env`:
```env
LOG_LEVEL=debug
NODE_ENV=development
```

### Step 2: Add Debug Breakpoints

```javascript
// In any controller or model
const logger = require('../utils/logger');

logger.debug('Request received:', { body: req.body, params: req.params });
logger.debug('Database query:', { query, params });
logger.debug('Result:', { result });
```

### Step 3: Database Query Debugging

```javascript
// In database.js, add query logging
async executeQuery(queryString, inputs = []) {
  try {
    const pool = await this.connect();
    const request = pool.request();
    
    // Log the query
    logger.debug('Executing SQL:', { query: queryString, inputs });
    
    inputs.forEach((input) => {
      if (input.type) {
        request.input(input.name, input.type, input.value);
      } else {
        request.input(input.name, input.value);
      }
    });
    
    const startTime = Date.now();
    const result = await request.query(queryString);
    const duration = Date.now() - startTime;
    
    logger.debug('Query completed:', { duration: `${duration}ms`, rowCount: result.recordset?.length });
    
    return result;
  } catch (error) {
    logger.error('Execute query error:', { error: error.message, query: queryString });
    throw error;
  }
}
```

### Step 4: API Request/Response Logging

Already configured with Morgan, but enhance:

```javascript
// In app.js, add detailed request logging
app.use((req, res, next) => {
  logger.debug('Incoming request:', {
    method: req.method,
    url: req.url,
    headers: req.headers,
    body: req.body,
    query: req.query,
    params: req.params
  });
  next();
});
```

### Step 5: Error Stack Traces

```javascript
// In errorHandler.js, ensure stack traces in development
const errorHandler = (err, req, res, next) => {
  // ... existing code ...
  
  if (config.server.env === 'development') {
    logger.error('Error details:', {
      message: err.message,
      stack: err.stack,
      name: err.name,
      code: err.code,
      number: err.number
    });
  }
  
  // ... rest of code ...
};
```

---

## 🔍 Common Issues & Solutions

### Issue 1: Database Connection Fails

**Symptoms:**
```
ConnectionError: Failed to connect to server
```

**Debug Steps:**
1. Check environment variables
```bash
node -e "require('dotenv').config(); console.log('DB_SERVER:', process.env.DB_SERVER)"
```

2. Test network connectivity
```bash
# Ping Azure SQL server
nc -zv your-server.database.windows.net 1433
```

3. Verify firewall rules in Azure SQL
4. Check connection string format
5. Verify SSL/encryption settings

**Solution:**
```env
DB_SERVER=your-server.database.windows.net
DB_ENCRYPT=true
DB_TRUST_SERVER_CERTIFICATE=false
```

### Issue 2: JWT Token Invalid

**Symptoms:**
```
401 Unauthorized - Invalid or expired token
```

**Debug Steps:**
1. Verify JWT_SECRET is set
2. Check token format in Authorization header
3. Decode token to check expiry

```javascript
// Decode JWT without verification (for debugging)
const jwt = require('jsonwebtoken');
const decoded = jwt.decode(token);
console.log('Token payload:', decoded);
console.log('Expires at:', new Date(decoded.exp * 1000));
```

**Solution:**
- Ensure JWT_SECRET matches between token generation and verification
- Check token hasn't expired
- Use correct Bearer format: `Authorization: Bearer token`

### Issue 3: Validation Errors Not Showing

**Debug Steps:**
```javascript
// In any route, add console.log
const { validationResult } = require('express-validator');

router.post('/endpoint', [...validators], (req, res) => {
  const errors = validationResult(req);
  console.log('Validation errors:', errors.array());
  // ...
});
```

### Issue 4: GitHub Service Fails

**Symptoms:**
```
Failed to fetch repository information from GitHub
```

**Debug Steps:**
1. Check GITHUB_TOKEN is set
2. Verify token has required permissions
3. Test GitHub API directly:

```bash
curl -H "Authorization: Bearer $GITHUB_TOKEN" \
  https://api.github.com/repos/owner/repo
```

4. Check rate limits:
```bash
curl -H "Authorization: Bearer $GITHUB_TOKEN" \
  https://api.github.com/rate_limit
```

### Issue 5: Pagination Not Working

**Debug:**
```javascript
// In any model list method
console.log('Pagination params:', { page, limit, offset });
console.log('SQL Query:', dataQuery);
console.log('Results:', result.recordset.length);
```

---

## 📊 Monitoring Checklist

### Production Monitoring

- [ ] Log aggregation setup (Azure Monitor, CloudWatch, etc.)
- [ ] Error rate alerts
- [ ] Response time monitoring
- [ ] Database connection pool monitoring
- [ ] API endpoint usage metrics
- [ ] Failed authentication attempts
- [ ] Rate limit hits

### Health Checks

```bash
# Automated health check
*/5 * * * * curl -f http://localhost:5000/health || echo "Health check failed"
```

---

## ✅ Final Review Checklist

### Before Deployment

- [ ] All environment variables documented
- [ ] Database migration tested
- [ ] All API endpoints tested
- [ ] Error handling verified
- [ ] Security audit passed (`npm audit`)
- [ ] Performance acceptable under load
- [ ] Logs not exposing sensitive data
- [ ] CORS configured correctly
- [ ] Rate limiting works
- [ ] Docker build successful
- [ ] Documentation complete
- [ ] GitHub token has correct permissions
- [ ] JWT secrets are strong and unique
- [ ] Database backups configured

### Post-Deployment

- [ ] Health endpoint responding
- [ ] Database connection stable
- [ ] Logs being written correctly
- [ ] Authentication working
- [ ] API responses match documentation
- [ ] Error notifications working
- [ ] Monitoring dashboards active

---

## 📝 Testing Script

Create `test-all.sh`:

```bash
#!/bin/bash

echo "🧪 Running Backend Tests..."

# 1. Environment check
echo "1. Checking environment..."
if [ ! -f .env ]; then
  echo "❌ .env file not found"
  exit 1
fi
echo "✅ Environment file exists"

# 2. Dependency check
echo "2. Checking dependencies..."
npm install
echo "✅ Dependencies installed"

# 3. Database connection
echo "3. Testing database connection..."
node -e "
const db = require('./src/config/database');
db.connect()
  .then(() => { console.log('✅ Database connected'); process.exit(0); })
  .catch(err => { console.error('❌ Database failed:', err.message); process.exit(1); });
"

# 4. Start server
echo "4. Starting server..."
npm start &
SERVER_PID=$!
sleep 5

# 5. Test health endpoint
echo "5. Testing health endpoint..."
if curl -f http://localhost:5000/health > /dev/null 2>&1; then
  echo "✅ Health check passed"
else
  echo "❌ Health check failed"
  kill $SERVER_PID
  exit 1
fi

# 6. Test API endpoints
echo "6. Testing API endpoints..."
# Add your API tests here

# Cleanup
kill $SERVER_PID
echo "✅ All tests completed"
```

Make it executable:
```bash
chmod +x test-all.sh
./test-all.sh
```

---

**Review Status**: Ready for implementation testing ✅
**Next Steps**: Follow the phase-by-phase review plan above
