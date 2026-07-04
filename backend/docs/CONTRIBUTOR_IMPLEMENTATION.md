# Contributor Management Implementation

## Overview

This document details the implementation of contributor management functionality in the InnerSource Portal backend.

## Files Modified/Created

### 1. Model: `src/models/ContributorModel.js`

**Purpose:** Database operations for project contributors

**Key Methods:**

- `create(contributorData)` - Add new contributor to project
- `getByProject(projectId, activeOnly)` - Get all contributors for a project
- `getById(contributorId)` - Get single contributor by ID
- `exists(projectId, userId)` - Check if contributor exists
- `updateStats(contributorId, stats)` - Update commit stats by contributor ID
- `updateCommitCountByUsername(projectId, gitUsername, commitCount)` - Update/create contributor by git username
- `bulkUpdateCommitCounts(updates)` - Bulk update multiple contributors
- `toggleStatus(contributorId, activeStatus)` - Toggle active/inactive status
- `delete(contributorId)` - Remove contributor from project
- `isContributor(projectId, userId)` - Check if user is active contributor

**Database Schema:**

```sql
project_contributors (
  contributor_id INT IDENTITY(1,1) PRIMARY KEY,
  project_id BIGINT NOT NULL,
  user_id INT NOT NULL,
  contribution_role NVARCHAR(100),
  commit_count INT DEFAULT 0,
  last_commit_date DATETIME2,
  active_status BIT DEFAULT 1,
  created_at DATETIME2 DEFAULT SYSUTCDATETIME(),
  updated_at DATETIME2 DEFAULT SYSUTCDATETIME()
)
```

**Key Features:**

- Uses MERGE statement for upsert operations (update or insert)
- Supports lookup by `git_username` from users table
- Returns detailed contributor info with user details via JOINs
- Proper error handling for user not found scenarios

### 2. Controller: `src/controllers/contributorController.js`

**Purpose:** HTTP request handlers for contributor endpoints

**Endpoints Implemented:**

#### PATCH `/api/v1/contributors/commit-count`

Update commit count by project_id and git_username

- **Auth:** Required
- **Body:** `{ project_id, git_username, commit_count }`
- **Auto-creates:** If contributor doesn't exist, creates new record

#### POST `/api/v1/contributors/bulk-update`

Bulk update multiple contributors

- **Auth:** Required
- **Body:** `{ updates: [{project_id, git_username, commit_count}, ...] }`
- **Returns:** Individual success/failure status for each update

#### GET `/api/v1/contributors/project/:projectId`

Get all contributors for a project

- **Auth:** None (Public)
- **Query:** `?activeOnly=true` (default: true)

#### GET `/api/v1/contributors/:contributorId`

Get single contributor details

- **Auth:** None (Public)

#### POST `/api/v1/contributors`

Add contributor to project (Admin only)

- **Auth:** Required (Admin)
- **Body:** `{ projectId, userId, contributionRole }`
- **Validation:** Checks for duplicate entries

#### PATCH `/api/v1/contributors/:contributorId/status`

Toggle contributor active status (Admin only)

- **Auth:** Required (Admin)
- **Body:** `{ active_status: boolean }`

#### DELETE `/api/v1/contributors/:contributorId`

Remove contributor (Admin only)

- **Auth:** Required (Admin)

### 3. Routes: `src/routes/contributorRoutes.js`

**Purpose:** Route definitions and middleware configuration

**Authentication:**

- Uses `authenticate` middleware from `src/middlewares/auth.js`
- Uses `authorizeAdmin` for admin-only endpoints

**Route Order (Important):**

1. Specific routes first (`/commit-count`, `/bulk-update`, `/project/:projectId`)
2. Generic routes last (`/:contributorId`)

### 4. App Configuration: `src/app.js`

**Changes:**

- Added contributor routes: `app.use(\`/api/\${apiVersion}/contributors\`, contributorRoutes)`

## Issues Fixed

### Issue #1: Missing Controller File

**Problem:** `contributorController.js` was not created
**Fix:** Created complete controller with all CRUD operations

### Issue #2: Column Name Mismatch

**Problem:** Database uses `git_username`, API was inconsistent
**Fix:**

- Model updated to query `git_username` column
- Controller and routes now use `git_username` consistently
- Documentation updated to reflect `git_username` usage

### Issue #3: Incorrect Auth Middleware Usage

**Problem:** Routes used `authMiddleware.protect` and `authMiddleware.restrictTo()` which don't exist
**Actual exports:** `authenticate`, `authorizeAdmin`, `optionalAuth`, `authorizeProjectOwner`
**Fix:** Updated routes to use correct middleware functions

### Issue #4: Date Function Usage

**Problem:** Used `GETDATE()` which returns local time
**Fix:** Changed to `SYSUTCDATETIME()` for UTC timestamps

### Issue #5: Duplicate Entry Prevention

**Problem:** No check before adding contributor
**Fix:** Added `exists()` method and validation in `addContributor` controller

## API Testing Examples

### Update Single Contributor

```bash
curl -X PATCH http://localhost:5002/api/v1/contributors/commit-count \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "project_id": 1,
    "git_username": "johndoe",
    "commit_count": 42
  }'
```

### Bulk Update

```bash
curl -X POST http://localhost:5002/api/v1/contributors/bulk-update \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "updates": [
      {"project_id": 1, "git_username": "johndoe", "commit_count": 42},
      {"project_id": 1, "git_username": "janesmith", "commit_count": 38},
      {"project_id": 2, "git_username": "johndoe", "commit_count": 15}
    ]
  }'
```

### Get Project Contributors

```bash
# All active contributors
curl http://localhost:5002/api/v1/contributors/project/1

# All contributors (including inactive)
curl http://localhost:5002/api/v1/contributors/project/1?activeOnly=false
```

### Add Contributor (Admin)

```bash
curl -X POST http://localhost:5002/api/v1/contributors \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "projectId": 1,
    "userId": 5,
    "contributionRole": "Maintainer"
  }'
```

## Implementation Best Practices

### 1. Error Handling

- All methods use try-catch blocks
- Specific error messages for different failure scenarios
- HTTP status codes: 400 (validation), 404 (not found), 409 (conflict), 500 (server error)

### 2. Input Validation

- Type checking for all inputs
- Range validation (positive numbers, non-empty strings)
- Array validation for bulk operations

### 3. Database Operations

- Uses parameterized queries to prevent SQL injection
- Proper SQL Server data type mapping
- OUTPUT clause for returning inserted/updated records

### 4. Logging

- Success operations logged with relevant details
- Helps with debugging and auditing

### 5. Backward Compatibility

- Supports both `github_username` and `git_username` in API
- Graceful handling of missing optional parameters

## Integration Points

### With User Management

- Contributors are linked to users via `user_id`
- Username lookup via `git_username` column in users table

### With Project Management

- Contributors are linked to projects via `project_id`
- Foreign key constraints ensure referential integrity

### With Authentication

- Most write operations require authentication
- Admin-only operations use role-based authorization

## Security Considerations

1. **Authentication:** All write operations require valid JWT token
2. **Authorization:** Admin role required for add/remove/toggle status
3. **Input Validation:** Prevents injection and malformed data
4. **SQL Injection:** Protected via parameterized queries

## Performance Optimizations

1. **Database Indexes:** Leverages existing indexes on `project_id` and `user_id`
2. **Efficient Queries:** JOINs used to reduce multiple query calls
3. **Bulk Operations:** Single transaction for multiple updates (via loop, can be optimized further)

## Future Improvements

1. **Transaction Support:** Wrap bulk updates in single database transaction
2. **Pagination:** Add pagination for large contributor lists
3. **Caching:** Cache contributor lists for frequently accessed projects
4. **Webhooks:** Trigger webhooks on contributor changes
5. **Batch Processing:** Use SQL table-valued parameters for true bulk operations
6. **Rate Limiting:** Per-user rate limits on commit count updates

## Testing Checklist

- [x] Model methods work with correct database schema
- [x] Controller exports all required functions
- [x] Routes use correct middleware
- [x] Server starts without errors
- [ ] API endpoints return correct responses
- [ ] Authentication works properly
- [ ] Authorization restricts admin endpoints
- [ ] Bulk update handles partial failures gracefully
- [ ] Duplicate prevention works
- [ ] Error messages are informative

## Documentation Updates

Updated files:

- `docs/API_DOCUMENTATION.md` - Added contributor endpoints
- `api-tests.txt` - Added curl examples for testing
- This file (`docs/CONTRIBUTOR_IMPLEMENTATION.md`)

---

**Last Updated:** 2025-11-03  
**Status:** Implementation Complete, Testing Pending
