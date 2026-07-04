# InnerSource Portal API Documentation

## Overview

The InnerSource Portal API is a comprehensive backend system for managing open-source projects within an organization. It provides endpoints for project management, user authentication, access requests, and project onboarding workflows.

**Base URL:** `http://localhost:5000/api/v1`  
**Authentication:** JWT Bearer Token

---

## Table of Contents

1. [Authentication](#authentication)
2. [Users](#users)
3. [Projects](#projects)
4. [Contributors](#contributors)
5. [Access Requests](#access-requests)
6. [Onboarding Requests](#onboarding-requests)
7. [Error Responses](#error-responses)

---

## Authentication

All protected endpoints require a JWT token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

### Register User

**POST** `/users/register`

Create a new user account.

**Request Body:**

```json
{
  "name": "John Doe",
  "email": "john.doe@example.com",
  "gitUsername": "johndoe"
}
```

**Response:** `201 Created`

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "userId": 1,
    "name": "John Doe",
    "email": "john.doe@example.com",
    "role": "user"
  }
}
```

### Login

**POST** `/users/login`

Authenticate user and receive JWT tokens.

**Request Body:**

```json
{
  "email": "john.doe@example.com"
}
```

**Response:** `200 OK`

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "userId": 1,
      "name": "John Doe",
      "email": "john.doe@example.com",
      "role": "user",
      "gitUsername": "johndoe"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

---

## Users

### Get User Profile

**GET** `/users/profile`

Get current authenticated user's profile.

**Headers:** `Authorization: Bearer <token>`

**Response:** `200 OK`

```json
{
  "success": true,
  "message": "User profile retrieved",
  "data": {
    "userId": 1,
    "name": "John Doe",
    "email": "john.doe@example.com",
    "role": "user",
    "gitUsername": "johndoe",
    "createdAt": "2025-01-15T10:00:00.000Z"
  }
}
```

### Update User Profile

**PUT** `/users/profile`

Update current user's profile information.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**

```json
{
  "name": "John Smith",
  "gitUsername": "johnsmith"
}
```

**Response:** `200 OK`

```json
{
  "success": true,
  "message": "Profile updated successfully",
  "data": {
    "userId": 1,
    "name": "John Smith",
    "email": "john.doe@example.com",
    "gitUsername": "johnsmith"
  }
}
```

### List Users (Admin Only)

**GET** `/users`

Get paginated list of all users.

**Headers:** `Authorization: Bearer <admin_token>`

**Query Parameters:**

- `page` (optional, default: 1)
- `limit` (optional, default: 20, max: 100)
- `role` (optional: "user" or "admin")
- `search` (optional: search by name, email, or git username)

**Response:** `200 OK`

```json
{
  "success": true,
  "message": "Users retrieved",
  "data": [
    {
      "user_id": 1,
      "name": "John Doe",
      "email": "john.doe@example.com",
      "role": "user",
      "git_username": "johndoe",
      "created_at": "2025-01-15T10:00:00.000Z"
    }
  ],
  "meta": {
    "currentPage": 1,
    "pageSize": 20,
    "totalPages": 5,
    "totalCount": 95,
    "hasNextPage": true,
    "hasPreviousPage": false
  }
}
```

---

## Projects

### List Projects

**GET** `/projects`

Get paginated list of projects with optional filters.

**Query Parameters:**

- `page` (optional, default: 1)
- `limit` (optional, default: 20)
- `search` (optional: search by title, description, or tech stack)
- `sourceHost` (optional: filter by source host)
- `techStack` (optional: filter by technology)
- `sortBy` (optional: "created_at", "title", "stars_count", "fork_count")
- `sortOrder` (optional: "asc" or "desc", default: "desc")

**Response:** `200 OK`

```json
{
  "success": true,
  "message": "Projects retrieved",
  "data": [
    {
      "project_id": 1,
      "title": "Awesome Project",
      "about": "An amazing open source project",
      "stars_count": 150,
      "fork_count": 45,
      "commit_count": 523,
      "open_issues_count": 12,
      "open_pull_requests": 5,
      "repo_url": "https://github.com/org/awesome-project",
      "tech_stack": "Node.js, React, PostgreSQL",
      "created_at": "2025-01-10T08:00:00.000Z"
    }
  ],
  "meta": {
    "currentPage": 1,
    "pageSize": 20,
    "totalPages": 3,
    "totalCount": 52
  }
}
```

### Get Project by ID

**GET** `/projects/:projectId`

Get detailed information about a specific project.

**Response:** `200 OK`

```json
{
  "success": true,
  "message": "Project retrieved",
  "data": {
    "project_id": 1,
    "title": "Awesome Project",
    "about": "An amazing open source project",
    "stars_count": 150,
    "fork_count": 45,
    "commit_count": 523,
    "open_issues_count": 12,
    "open_pull_requests": 5,
    "subscriber_count": 78,
    "repo_url": "https://github.com/org/awesome-project",
    "doc_url": "https://docs.example.com",
    "project_logo_url": "https://example.com/logo.png",
    "default_branch": "main",
    "tech_stack": "Node.js, React, PostgreSQL",
    "source_host": "GitHub",
    "active_contributors": 12,
    "owners_count": 2,
    "total_views": 1523,
    "owners": [
      {
        "owner_id": 1,
        "user_id": 5,
        "owner_name": "Jane Smith",
        "owner_email": "jane@example.com",
        "git_username": "janesmith"
      }
    ],
    "contributors": [
      {
        "contributor_id": 1,
        "user_id": 10,
        "user_name": "Bob Johnson",
        "contribution_role": "maintainer",
        "commit_count": 234,
        "active_status": 1
      }
    ]
  }
}
```

### Create Project (Admin Only)

**POST** `/projects`

Create a new project.

**Headers:** `Authorization: Bearer <admin_token>`

**Request Body:**

```json
{
  "title": "New Amazing Project",
  "about": "Project description",
  "repoUrl": "https://github.com/org/new-project",
  "docUrl": "https://docs.example.com",
  "projectLogoUrl": "https://example.com/logo.png",
  "defaultBranch": "main",
  "techStack": "Python, Django, PostgreSQL",
  "sourceHost": "GitHub",
  "ownerUserIds": [1, 2]
}
```

**Response:** `201 Created`

```json
{
  "success": true,
  "message": "Project created successfully",
  "data": {
    "project_id": 15,
    "title": "New Amazing Project",
    "about": "Project description",
    "repo_url": "https://github.com/org/new-project",
    "created_at": "2025-10-31T12:00:00.000Z"
  }
}
```

### Search Projects

**GET** `/projects/search`

Full-text search across project titles and descriptions.

**Query Parameters:**

- `q` (required: search query)
- `page` (optional)
- `limit` (optional)

**Response:** `200 OK`

```json
{
  "success": true,
  "message": "Search results",
  "data": [
    {
      "project_id": 3,
      "title": "React Component Library",
      "about": "Reusable React components",
      "RANK": 85
    }
  ]
}
```

### Sync Project Stats from GitHub

**POST** `/projects/:projectId/sync`

Synchronize project statistics from GitHub.

**Headers:** `Authorization: Bearer <admin_token>`

**Response:** `200 OK`

```json
{
  "success": true,
  "message": "Project stats synced successfully",
  "data": {
    "project_id": 1,
    "stars_count": 152,
    "fork_count": 46,
    "commit_count": 530,
    "last_updated_at": "2025-10-31T12:30:00.000Z"
  }
}
```

---

## Contributors

### Update Contributor Commit Count

**PATCH** `/contributors/commit-count`

Update commit count for a contributor by project ID and git username. This endpoint automatically creates a contributor record if one doesn't exist.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**

```json
{
  "project_id": 1,
  "git_username": "johndoe",
  "commit_count": 25
}
```

**Response:** `200 OK`

```json
{
  "success": true,
  "message": "Contributor commit count updated successfully",
  "data": {
    "contributor_id": 3,
    "project_id": 1,
    "user_id": 5,
    "commit_count": 25,
    "last_commit_date": "2025-01-15T10:30:00.000Z",
    "active_status": true
  }
}
```

**Error Responses:**

- `404 Not Found`: User with git_username not found
- `400 Bad Request`: Missing or invalid parameters

---

### Bulk Update Commit Counts

**POST** `/contributors/bulk-update`

Update commit counts for multiple contributors in a single request.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**

```json
{
  "updates": [
    {
      "project_id": 1,
      "git_username": "johndoe",
      "commit_count": 25
    },
    {
      "project_id": 1,
      "git_username": "janesmith",
      "commit_count": 18
    },
    {
      "project_id": 2,
      "git_username": "johndoe",
      "commit_count": 42
    }
  ]
}
```

**Response:** `200 OK`

```json
{
  "success": true,
  "message": "Bulk update completed: 3 successful, 0 failed",
  "data": {
    "total": 3,
    "successful": 3,
    "failed": 0,
    "results": [
      {
        "success": true,
        "project_id": 1,
        "git_username": "johndoe",
        "data": {
          "contributor_id": 3,
          "project_id": 1,
          "user_id": 5,
          "commit_count": 25,
          "last_commit_date": "2025-01-15T10:30:00.000Z",
          "active_status": true
        }
      },
      {
        "success": true,
        "project_id": 1,
        "git_username": "janesmith",
        "data": {
          "contributor_id": 4,
          "project_id": 1,
          "user_id": 6,
          "commit_count": 18,
          "last_commit_date": "2025-01-15T10:30:00.000Z",
          "active_status": true
        }
      }
    ]
  }
}
```

---

### Get Project Contributors

**GET** `/contributors/project/:projectId`

Get all contributors for a specific project.

**Query Parameters:**

- `activeOnly` (optional): Filter by active status (default: `true`)

**Response:** `200 OK`

```json
{
  "success": true,
  "message": "Contributors retrieved successfully",
  "data": [
    {
      "contributor_id": 3,
      "project_id": 1,
      "user_id": 5,
      "name": "John Doe",
      "email": "john.doe@example.com",
      "git_username": "johndoe",
      "commit_count": 25,
      "last_commit_date": "2025-01-15T10:30:00.000Z",
      "active_status": true,
      "created_at": "2025-01-01T00:00:00.000Z"
    }
  ]
}
```

---

### Add Contributor to Project

**POST** `/contributors`

Add a new contributor to a project. (Admin only)

**Headers:** `Authorization: Bearer <admin_token>`

**Request Body:**

```json
{
  "project_id": 1,
  "user_id": 5,
  "commit_count": 0
}
```

**Response:** `201 Created`

```json
{
  "success": true,
  "message": "Contributor added successfully",
  "data": {
    "contributor_id": 3,
    "project_id": 1,
    "user_id": 5,
    "commit_count": 0,
    "last_commit_date": null,
    "active_status": true
  }
}
```

---

### Toggle Contributor Status

**PATCH** `/contributors/:contributorId/status`

Toggle contributor's active status. (Admin only)

**Headers:** `Authorization: Bearer <admin_token>`

**Request Body:**

```json
{
  "active_status": false
}
```

**Response:** `200 OK`

```json
{
  "success": true,
  "message": "Contributor status updated successfully"
}
```

---

### Remove Contributor

**DELETE** `/contributors/:contributorId`

Remove a contributor from a project. (Admin only)

**Headers:** `Authorization: Bearer <admin_token>`

**Response:** `200 OK`

```json
{
  "success": true,
  "message": "Contributor removed successfully"
}
```

---

## Access Requests

### Create Access Request

**POST** `/access-requests`

Request access to contribute or use a project.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**

```json
{
  "projectId": 1,
  "requestType": "contribute",
  "remarks": "I would like to contribute to this project"
}
```

**Response:** `201 Created`

```json
{
  "success": true,
  "message": "Access request created successfully",
  "data": {
    "request_id": 25,
    "project_id": 1,
    "user_id": 10,
    "request_type": "contribute",
    "status": "pending",
    "requested_on": "2025-10-31T14:00:00.000Z"
  }
}
```

### List Access Requests (Admin Only)

**GET** `/access-requests`

Get all access requests with filters.

**Headers:** `Authorization: Bearer <admin_token>`

**Query Parameters:**

- `page`, `limit`
- `projectId` (optional)
- `userId` (optional)
- `status` (optional: "pending", "approved", "rejected")
- `requestType` (optional: "contribute", "use")

**Response:** `200 OK`

```json
{
  "success": true,
  "message": "Access requests retrieved",
  "data": [
    {
      "request_id": 25,
      "project_id": 1,
      "user_id": 10,
      "request_type": "contribute",
      "status": "pending",
      "user_name": "Bob Johnson",
      "user_email": "bob@example.com",
      "project_title": "Awesome Project",
      "requested_on": "2025-10-31T14:00:00.000Z"
    }
  ],
  "meta": { "currentPage": 1, "totalCount": 42 }
}
```

### Approve Access Request (Admin Only)

**POST** `/access-requests/:requestId/approve`

Approve a pending access request.

**Headers:** `Authorization: Bearer <admin_token>`

**Request Body:**

```json
{
  "remarks": "Request approved. Welcome to the project!"
}
```

**Response:** `200 OK`

```json
{
  "success": true,
  "message": "Access request approved",
  "data": {
    "request_id": 25,
    "status": "approved",
    "resolved_on": "2025-10-31T15:00:00.000Z"
  }
}
```

---

## Onboarding Requests

### Create Onboarding Request

**POST** `/onboarding`

Submit a request to onboard a new project to the portal.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**

```json
{
  "projectTitle": "My Awesome Library",
  "projectSourceHost": "GitHub",
  "projectRepoUrl": "https://github.com/myorg/awesome-lib",
  "projectDefaultBranch": "main",
  "about": "A utility library for developers",
  "projectLogoUrl": "https://example.com/logo.png",
  "techStack": "JavaScript, TypeScript",
  "docUrl": "https://docs.awesome-lib.com",
  "ownerGitIds": "user1, user2",
  "projectTags": "library, utilities, open-source"
}
```

**Response:** `201 Created`

```json
{
  "success": true,
  "message": "Onboarding request submitted successfully",
  "data": {
    "onboard_request_id": 12,
    "project_title": "My Awesome Library",
    "status": "pending",
    "submitted_on": "2025-10-31T16:00:00.000Z"
  }
}
```

### List Onboarding Requests (Admin Only)

**GET** `/onboarding`

Get all onboarding requests.

**Headers:** `Authorization: Bearer <admin_token>`

**Query Parameters:**

- `page`, `limit`
- `status` (optional: "pending", "approved", "rejected")
- `search` (optional)

**Response:** `200 OK`

### Approve Onboarding Request (Admin Only)

**POST** `/onboarding/:requestId/approve`

Approve an onboarding request and create the project.

**Headers:** `Authorization: Bearer <admin_token>`

**Request Body:**

```json
{
  "adminRemarks": "Project approved and created successfully"
}
```

**Response:** `200 OK`

```json
{
  "success": true,
  "message": "Onboarding request approved and project created",
  "data": {
    "request": {
      "onboard_request_id": 12,
      "status": "approved",
      "reviewed_on": "2025-10-31T17:00:00.000Z"
    },
    "project": {
      "project_id": 20,
      "title": "My Awesome Library",
      "repo_url": "https://github.com/myorg/awesome-lib"
    }
  }
}
```

---

## Error Responses

All error responses follow this format:

```json
{
  "success": false,
  "message": "Error message describing what went wrong",
  "errors": {
    "field": "Specific error details (optional)"
  }
}
```

### Common HTTP Status Codes

- `200 OK` - Request succeeded
- `201 Created` - Resource created successfully
- `400 Bad Request` - Invalid request data
- `401 Unauthorized` - Authentication required or invalid token
- `403 Forbidden` - Insufficient permissions
- `404 Not Found` - Resource not found
- `409 Conflict` - Resource already exists or conflict
- `500 Internal Server Error` - Server error

### Example Error Response

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "email",
      "message": "Valid email is required",
      "value": "invalid-email"
    }
  ]
}
```

---

## Rate Limiting

API requests are rate-limited to **100 requests per 15 minutes** per IP address.

When rate limit is exceeded:

```json
{
  "success": false,
  "message": "Too many requests from this IP, please try again later."
}
```

---

## Pagination

List endpoints support pagination with the following query parameters:

- `page` - Page number (default: 1)
- `limit` - Items per page (default: 20, max: 100)

Pagination metadata is returned in the `meta` field:

```json
{
  "meta": {
    "currentPage": 1,
    "pageSize": 20,
    "totalPages": 5,
    "totalCount": 95,
    "hasNextPage": true,
    "hasPreviousPage": false
  }
}
```

---

## Testing the API

### Using cURL

```bash
# Register a user
curl -X POST http://localhost:5000/api/v1/users/register \
  -H "Content-Type: application/json" \
  -d '{"name":"John Doe","email":"john@example.com"}'

# Login
curl -X POST http://localhost:5000/api/v1/users/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com"}'

# Get projects (with token)
curl http://localhost:5000/api/v1/projects \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Using Postman

Import the API endpoints into Postman:

1. Base URL: `http://localhost:5000/api/v1`
2. Add Authorization header with Bearer token for protected routes
3. Set Content-Type to `application/json`

---

## Support

For issues or questions, please contact the development team or create an issue in the repository.
