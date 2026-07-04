# Contributing to InnerSource Portal Backend

Thank you for your interest in contributing to the InnerSource Portal Backend! This document provides guidelines and instructions for contributing.

## 📋 Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Workflow](#development-workflow)
- [Coding Standards](#coding-standards)
- [Testing Guidelines](#testing-guidelines)
- [Pull Request Process](#pull-request-process)
- [Reporting Bugs](#reporting-bugs)
- [Feature Requests](#feature-requests)

## 🤝 Code of Conduct

- Be respectful and inclusive
- Welcome newcomers and help them get started
- Focus on constructive feedback
- Collaborate openly and transparently

## 🚀 Getting Started

### Prerequisites

- Node.js >= 18.0.0
- npm >= 9.0.0
- Azure SQL Database access
- GitHub account

### Setup Development Environment

1. **Fork and clone the repository:**

```bash
git clone https://github.com/your-username/innersource-portal.git
cd innersource-portal/backend
```

2. **Install dependencies:**

```bash
npm install
```

3. **Set up environment variables:**

```bash
cp .env.example .env
# Edit .env with your configuration
```

4. **Run database migration:**

```bash
npm run migrate
```

5. **Start development server:**

```bash
npm run dev
```

## 🔄 Development Workflow

### Branch Strategy

We use **Git Flow** branching model:

```
main (production)
  └── develop (staging)
       ├── feature/feature-name
       ├── bugfix/bug-description
       └── hotfix/critical-fix
```

### Creating a Branch

1. **For new features:**

```bash
git checkout develop
git pull origin develop
git checkout -b feature/your-feature-name
```

2. **For bug fixes:**

```bash
git checkout develop
git pull origin develop
git checkout -b bugfix/bug-description
```

3. **For hotfixes (critical production bugs):**

```bash
git checkout main
git pull origin main
git checkout -b hotfix/critical-issue
```

### Commit Message Convention

Use **semantic commit messages**:

```
type(scope): brief description

[optional body]

[optional footer]
```

**Types:**

- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code formatting (no functional changes)
- `refactor`: Code refactoring
- `perf`: Performance improvements
- `test`: Adding or updating tests
- `chore`: Maintenance tasks
- `ci`: CI/CD changes

**Examples:**

```bash
git commit -m "feat(auth): add JWT refresh token support"
git commit -m "fix(db): resolve connection pool leak"
git commit -m "docs(api): update endpoint documentation"
git commit -m "refactor(models): optimize query performance"
```

## 📝 Coding Standards

### JavaScript Style Guide

1. **Use ES6+ features:**

```javascript
// ✅ Good
const getData = async () => {
  const result = await fetchData();
  return result;
};

// ❌ Bad
var getData = function () {
  return fetchData().then(function (result) {
    return result;
  });
};
```

2. **Use async/await instead of callbacks:**

```javascript
// ✅ Good
try {
  const user = await UserModel.findById(id);
  const projects = await ProjectModel.getByUser(user.userId);
  return projects;
} catch (error) {
  throw error;
}

// ❌ Bad
UserModel.findById(id, (err, user) => {
  if (err) return callback(err);
  ProjectModel.getByUser(user.userId, callback);
});
```

3. **Use meaningful variable names:**

```javascript
// ✅ Good
const userProjects = await getUserProjects(userId);
const isAuthorized = checkPermission(user, resource);

// ❌ Bad
const up = await getUP(uid);
const auth = chkPerm(u, r);
```

4. **Follow DRY principle (Don't Repeat Yourself):**

```javascript
// ✅ Good
const createResponse = (data, message = "Success") => ({
  success: true,
  data,
  message,
});

// ❌ Bad
// Repeating same object structure everywhere
res.json({ success: true, data: user, message: "User created" });
res.json({ success: true, data: project, message: "Project created" });
```

### File Organization

- **Models:** Database operations only
- **Controllers:** Request handling and response formatting
- **Services:** Business logic and external API calls
- **Routes:** Endpoint definitions and validation
- **Middleware:** Cross-cutting concerns (auth, logging, errors)
- **Utils:** Helper functions

### Error Handling

Always use try-catch in async functions:

```javascript
exports.getProject = async (req, res, next) => {
  try {
    // Your logic here
    const project = await ProjectModel.findById(req.params.id);

    if (!project) {
      return sendError(res, 404, "Project not found");
    }

    return sendSuccess(res, 200, "Project found", project);
  } catch (error) {
    next(error); // Pass to error handler middleware
  }
};
```

### Security Best Practices

1. **Always use parameterized queries:**

```javascript
// ✅ Good
const result = await database.executeQuery(
  "SELECT * FROM users WHERE email = @email",
  [{ name: "email", type: sql.NVarChar, value: email }]
);

// ❌ Bad - SQL injection vulnerability!
const query = `SELECT * FROM users WHERE email = '${email}'`;
```

2. **Validate all input:**

```javascript
// Use express-validator
router.post(
  "/projects",
  [
    body("title").trim().notEmpty().isLength({ max: 255 }),
    body("repoUrl").isURL(),
    validate,
  ],
  controller.createProject
);
```

3. **Never log sensitive data:**

```javascript
// ✅ Good
logger.info("User logged in", { userId: user.userId, email: user.email });

// ❌ Bad
logger.info("User logged in", { user }); // May contain sensitive data
```

## 🧪 Testing Guidelines

### Writing Tests

1. **Unit tests for models:**

```javascript
describe("UserModel", () => {
  it("should create a new user", async () => {
    const userData = {
      name: "Test User",
      email: "test@example.com",
      gitUsername: "testuser",
    };

    const user = await UserModel.create(userData);

    expect(user).toHaveProperty("userId");
    expect(user.email).toBe("test@example.com");
  });
});
```

2. **Integration tests for endpoints:**

```javascript
const request = require("supertest");
const app = require("../src/app");

describe("POST /api/v1/users/register", () => {
  it("should register a new user", async () => {
    const response = await request(app).post("/api/v1/users/register").send({
      name: "Test User",
      email: "test@example.com",
      gitUsername: "testuser",
    });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
  });
});
```

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm test -- --coverage
```

### Test Coverage Requirements

- **Minimum coverage:** 70%
- **Critical paths:** 90%+ (auth, payments, security)
- **All new features:** Must include tests

## 🔍 Pull Request Process

### Before Submitting

1. **Update from develop:**

```bash
git checkout develop
git pull origin develop
git checkout your-branch
git rebase develop
```

2. **Run tests:**

```bash
npm test
```

3. **Run linter:**

```bash
npm run lint
```

4. **Update documentation:**

- Update API_DOCUMENTATION.md if endpoints changed
- Update KNOWLEDGE_TRANSFER.md if architecture changed
- Update README.md if setup process changed

### Submitting a Pull Request

1. **Push your branch:**

```bash
git push origin your-branch
```

2. **Create PR on GitHub:**

- Use a descriptive title
- Reference related issues (#123)
- Describe what changed and why
- Include screenshots if UI changes
- List any breaking changes

3. **PR Template:**

```markdown
## Description

Brief description of changes

## Type of Change

- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Related Issues

Fixes #123

## Changes Made

- Added JWT refresh token support
- Updated authentication middleware
- Added tests for token refresh

## Testing

- [ ] Unit tests pass
- [ ] Integration tests pass
- [ ] Manual testing completed

## Documentation

- [ ] Updated API documentation
- [ ] Updated README if needed
- [ ] Added code comments

## Checklist

- [ ] Code follows project style
- [ ] Self-reviewed code
- [ ] Tests added/updated
- [ ] Documentation updated
- [ ] No console.log statements
- [ ] No merge conflicts
```

### Code Review Process

1. **Automated checks must pass:**

   - Linting
   - Tests
   - Security scan

2. **At least one approval required**

3. **Address review comments:**

   - Make requested changes
   - Push updates
   - Re-request review

4. **Squash and merge:**
   - Keep git history clean
   - Use meaningful commit message

## 🐛 Reporting Bugs

### Before Reporting

1. **Check existing issues:** Search for similar reports
2. **Try latest version:** Update and test again
3. **Minimal reproduction:** Create smallest test case

### Bug Report Template

```markdown
**Description:**
Clear description of the bug

**Steps to Reproduce:**

1. Go to '...'
2. Click on '....'
3. See error

**Expected Behavior:**
What should happen

**Actual Behavior:**
What actually happens

**Environment:**

- Node.js version:
- OS:
- Database version:

**Logs:**
```

paste relevant logs

```

**Additional Context:**
Any other relevant information
```

## 💡 Feature Requests

### Feature Request Template

```markdown
**Problem Statement:**
What problem does this solve?

**Proposed Solution:**
How should it work?

**Alternatives Considered:**
Other approaches you've thought about

**Use Cases:**
Who would use this and how?

**Additional Context:**
Any other relevant information
```

## 📚 Additional Resources

- [Quick Start Guide](./docs/QUICK_START.md)
- [API Documentation](./docs/API_DOCUMENTATION.md)
- [Knowledge Transfer](./docs/KNOWLEDGE_TRANSFER.md)
- [Review & Debugging Plan](./docs/REVIEW_DEBUGGING_PLAN.md)

## 🙏 Thank You!

Your contributions make this project better for everyone. We appreciate your time and effort!

---

**Questions?** Feel free to ask in discussions or create an issue.
