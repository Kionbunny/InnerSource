# Quick Start Guide

## 🚀 Getting Started in 5 Minutes

This guide will help you get the InnerSource Portal backend up and running quickly.

### Prerequisites Check

Before starting, ensure you have:

```bash
# Check Node.js version (should be >= 18)
node --version

# Check npm version (should be >= 9)
npm --version

# Check if you can connect to Azure SQL
# (You'll need Azure SQL Database credentials)
```

---

## Step 1: Environment Setup (2 minutes)

### 1.1 Install Dependencies

```bash
cd backend
npm install
```

### 1.2 Configure Environment

```bash
# Copy the example file
cp .env.example .env

# Edit .env with your actual values
nano .env  # or use your preferred editor
```

**Minimum Required Configuration:**

```env
# Server
NODE_ENV=development
PORT=5000

# Azure SQL Database (REQUIRED)
DB_SERVER=your-server.database.windows.net
DB_NAME=innersource_portal
DB_USER=your-username
DB_PASSWORD=your-password
DB_ENCRYPT=true

# JWT (REQUIRED - use a strong random string)
JWT_SECRET=your-super-secret-jwt-key-at-least-32-chars-long
JWT_EXPIRE=7d

# GitHub (Optional - for sync features)
GITHUB_TOKEN=ghp_your_github_token_here

# CORS (Adjust for your frontend)
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173
```

**Generate a secure JWT secret:**

```bash
# On macOS/Linux
openssl rand -base64 32

# Or use Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

---

## Step 2: Database Setup (1 minute)

### 2.1 Create Azure SQL Database

If you haven't already:

1. Go to [Azure Portal](https://portal.azure.com)
2. Create a new SQL Database
3. Configure firewall to allow your IP
4. Note the connection details

### 2.2 Run Migration

```bash
# This creates all tables
npm run migrate
```

**Expected Output:**
```
Connecting to Azure SQL Database...
Database connected successfully
Executing 10 SQL statements...
Database migration completed successfully
```

**If migration fails:**
- Check database credentials in `.env`
- Verify firewall rules allow your IP
- Ensure database exists

---

## Step 3: Start the Server (30 seconds)

### Development Mode (with auto-restart)

```bash
npm run dev
```

### Production Mode

```bash
npm start
```

**Expected Output:**
```
Server running in development mode on port 5000
API Version: v1
Health check: http://localhost:5000/health
Database connection established
```

---

## Step 4: Verify Installation (1 minute)

### 4.1 Check Health Endpoint

```bash
curl http://localhost:5000/health
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Server is running",
  "timestamp": "2025-10-31T...",
  "environment": "development"
}
```

### 4.2 Run Automated Tests

```bash
# Make the test script executable
chmod +x test-api.sh

# Run tests
./test-api.sh
```

**Expected:** All 10 tests should pass ✓

---

## Step 5: Create Your First User & Test API

### 5.1 Register a User

```bash
curl -X POST http://localhost:5000/api/v1/users/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Admin User",
    "email": "admin@example.com",
    "gitUsername": "adminuser"
  }'
```

### 5.2 Login & Get Token

```bash
curl -X POST http://localhost:5000/api/v1/users/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com"
  }'
```

**Save the accessToken from the response!**

### 5.3 Test Authenticated Endpoint

```bash
# Replace YOUR_TOKEN with the actual token
TOKEN="your_access_token_here"

curl http://localhost:5000/api/v1/users/profile \
  -H "Authorization: Bearer $TOKEN"
```

---

## 🎯 Next Steps

### Make User an Admin (Database Query)

Connect to your Azure SQL Database and run:

```sql
UPDATE users 
SET role = 'admin' 
WHERE email = 'admin@example.com';
```

### Create Your First Project (as Admin)

```bash
curl -X POST http://localhost:5000/api/v1/projects \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "My First Project",
    "about": "A test project",
    "repoUrl": "https://github.com/your-org/repo",
    "techStack": "Node.js, React",
    "sourceHost": "GitHub",
    "ownerUserIds": [1]
  }'
```

### Explore the API

- **API Documentation:** [API_DOCUMENTATION.md](./API_DOCUMENTATION.md)
- **All Endpoints:** See README.md
- **Postman Collection:** Import endpoints into Postman

---

## 🐛 Troubleshooting

### Server Won't Start

**Check port availability:**
```bash
lsof -i :5000
# If port is in use, either:
# 1. Kill the process using it
# 2. Change PORT in .env
```

### Database Connection Failed

```bash
# Test environment variables are loaded
node -e "require('dotenv').config(); console.log(require('./src/config').database)"

# Check if server is reachable
nc -zv your-server.database.windows.net 1433
```

**Common fixes:**
1. Check Azure SQL firewall rules
2. Verify DB_ENCRYPT=true for Azure
3. Check credentials are correct
4. Ensure database exists

### JWT Token Invalid

**Check JWT_SECRET is set:**
```bash
node -e "require('dotenv').config(); console.log('JWT_SECRET length:', process.env.JWT_SECRET?.length)"
```

Should be at least 32 characters.

### GitHub Sync Not Working

**Verify GitHub token:**
```bash
curl -H "Authorization: Bearer $GITHUB_TOKEN" \
  https://api.github.com/user
```

**Required token permissions:**
- `public_repo` (for public repositories)
- `read:org` (optional, for organization repos)

---

## 📚 Useful Commands

### Development

```bash
# Start with auto-reload
npm run dev

# Run migration
npm run migrate

# Run tests
npm test

# Check for security issues
npm audit

# Fix security issues
npm audit fix
```

### Production

```bash
# Install production dependencies only
npm ci --only=production

# Start server
npm start
```

### Docker

```bash
# Build image
docker build -t innersource-backend .

# Run container
docker run -p 5000:5000 --env-file .env innersource-backend

# View logs
docker logs -f <container_id>
```

### Database

```bash
# Backup database (Azure CLI)
az sql db export \
  --resource-group myResourceGroup \
  --server myServer \
  --name innersource_portal \
  --storage-key-type StorageAccessKey \
  --storage-key <key> \
  --storage-uri https://mystorageaccount.blob.core.windows.net/backups/backup.bacpac

# View tables
node -e "
const db = require('./src/config/database');
db.connect().then(() => {
  db.query('SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_TYPE = \\'BASE TABLE\\'')
    .then(result => console.log(result.recordset));
});
"
```

---

## 🔐 Security Checklist

Before deploying to production:

- [ ] Change all default secrets and passwords
- [ ] Use strong JWT_SECRET (32+ characters)
- [ ] Enable HTTPS in production
- [ ] Configure CORS for your domain only
- [ ] Set NODE_ENV=production
- [ ] Review and restrict database firewall rules
- [ ] Enable Azure SQL audit logging
- [ ] Set up error monitoring
- [ ] Configure rate limiting appropriately
- [ ] Review all environment variables

---

## 📊 Monitoring

### View Logs

```bash
# Development (console)
npm run dev

# Production (files)
tail -f logs/combined-*.log
tail -f logs/error-*.log
```

### Monitor Database

```bash
# Check active connections
node -e "
const db = require('./src/config/database');
db.connect().then(() => {
  console.log('Pool:', db.getPool()?.pool);
});
"
```

### API Metrics

```bash
# Request count
grep 'GET\|POST\|PUT\|DELETE' logs/combined-*.log | wc -l

# Error count
grep 'ERROR' logs/error-*.log | wc -l

# Response times (if using morgan)
grep -oP '\d+ms' logs/combined-*.log | sed 's/ms//' | \
  awk '{sum+=$1; count++} END {print "Avg:", sum/count, "ms"}'
```

---

## 🎓 Learn More

- **Architecture:** See README.md for detailed architecture
- **API Reference:** Full API documentation in API_DOCUMENTATION.md
- **Review Plan:** Check REVIEW_DEBUGGING_PLAN.md for testing
- **Database Schema:** See database/schema.sql

---

## 💡 Pro Tips

1. **Use environment-specific .env files:**
   - `.env.development`
   - `.env.production`
   - `.env.test`

2. **Enable debug logging during development:**
   ```env
   LOG_LEVEL=debug
   ```

3. **Use Postman/Insomnia for API testing:**
   - Import all endpoints
   - Save tokens as environment variables
   - Create test collections

4. **Set up Git hooks for pre-commit checks:**
   ```bash
   npm install --save-dev husky
   npx husky install
   npx husky add .git/hooks/pre-commit "npm test"
   ```

5. **Monitor Azure SQL performance:**
   - Enable Query Performance Insights
   - Review slow queries
   - Adjust indexes as needed

---

## 🆘 Getting Help

If you encounter issues:

1. Check [REVIEW_DEBUGGING_PLAN.md](./REVIEW_DEBUGGING_PLAN.md)
2. Review server logs in `logs/` directory
3. Enable debug logging: `LOG_LEVEL=debug`
4. Test database connection independently
5. Verify all environment variables are set

---

**You're all set! 🎉**

The backend is now running and ready to integrate with your frontend!
