# InnerSource Portal - Backend API

A production-ready Node.js + Express.js backend for managing InnerSource projects, users, contributors, and access workflows with Azure SQL Database.

## 🚀 Features

- **RESTful API** with Express.js
- **Azure SQL Database** integration with connection pooling
- **JWT Authentication** with role-based access control (admin/user)
- **Comprehensive Validation** using express-validator
- **Centralized Error Handling** with detailed logging
- **GitHub Integration** for project stats synchronization
- **Pagination & Filtering** on all list endpoints
- **Rate Limiting** to prevent abuse
- **Security** with Helmet.js, CORS, and encryption
- **Logging** with Winston (file rotation)
- **Docker Support** for easy deployment
- **Full-text Search** on projects
- **Modular Architecture** with clear separation of concerns

## 📋 Prerequisites

- **Node.js** >= 18.0.0
- **npm** >= 9.0.0
- **Azure SQL Database** instance
- **GitHub Personal Access Token** (for GitHub sync features)

## 🛠️ Installation

### 1. Clone the repository

```bash
cd innersource-portal/backend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Copy the example environment file:

```bash
cp .env.example .env
```

Edit `.env` with your configuration:

```env
# Server
NODE_ENV=development
PORT=5000

# Azure SQL Database
DB_SERVER=your-server.database.windows.net
DB_NAME=innersource_portal
DB_USER=your-username
DB_PASSWORD=your-password
DB_ENCRYPT=true

# JWT
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRE=7d

# GitHub
GITHUB_TOKEN=your-github-token

# CORS
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173
```

### 4. Run database migration

Execute the schema to create tables:

```bash
npm run migrate
```

Or manually run the `database/schema.sql` file in your Azure SQL Database.

### 5. Start the server

**Development mode (with hot reload):**

```bash
npm run dev
```

**Production mode:**

```bash
npm start
```

The server will start on `http://localhost:5000`

## 🏗️ Project Structure

```
backend/
├── src/
│   ├── config/           # Configuration files
│   │   ├── index.js      # Central config
│   │   ├── database.js   # Database connection
│   │   └── migrate.js    # Migration script
│   ├── controllers/      # Business logic
│   │   ├── userController.js
│   │   ├── projectController.js
│   │   ├── accessRequestController.js
│   │   └── onboardingController.js
│   ├── models/           # Data access layer
│   │   ├── UserModel.js
│   │   ├── ProjectModel.js
│   │   ├── AccessRequestModel.js
│   │   ├── ContributorModel.js
│   │   ├── ProjectOwnerModel.js
│   │   └── OnboardingRequestModel.js
│   ├── routes/           # API routes
│   │   ├── userRoutes.js
│   │   ├── projectRoutes.js
│   │   ├── accessRequestRoutes.js
│   │   └── onboardingRoutes.js
│   ├── middlewares/      # Express middlewares
│   │   ├── auth.js       # JWT authentication
│   │   ├── errorHandler.js
│   │   └── validate.js
│   ├── services/         # External services
│   │   └── githubService.js
│   ├── utils/            # Helper functions
│   │   ├── auth.js       # Auth utilities
│   │   ├── helpers.js    # Common helpers
│   │   └── logger.js     # Winston logger
│   └── app.js            # Express app setup
├── index.js              # Server entry point
├── package.json
├── Dockerfile
├── .env.example
└── API_DOCUMENTATION.md
```

## 📡 API Endpoints

### Authentication

- `POST /api/v1/users/register` - Register new user
- `POST /api/v1/users/login` - User login

### Users

- `GET /api/v1/users/profile` - Get current user profile
- `PUT /api/v1/users/profile` - Update profile
- `GET /api/v1/users` - List users (admin)
- `PUT /api/v1/users/:userId/role` - Update user role (admin)

### Projects

- `GET /api/v1/projects` - List projects (with filters)
- `GET /api/v1/projects/search` - Full-text search
- `GET /api/v1/projects/trending` - Get trending projects
- `GET /api/v1/projects/:projectId` - Get project details
- `POST /api/v1/projects` - Create project (admin)
- `PUT /api/v1/projects/:projectId` - Update project (admin)
- `DELETE /api/v1/projects/:projectId` - Delete project (admin)
- `POST /api/v1/projects/:projectId/sync` - Sync GitHub stats (admin)

### Access Requests

- `POST /api/v1/access-requests` - Create access request
- `GET /api/v1/access-requests` - List requests (admin)
- `GET /api/v1/access-requests/me` - Get user's requests
- `POST /api/v1/access-requests/:id/approve` - Approve (admin)
- `POST /api/v1/access-requests/:id/reject` - Reject (admin)

### Onboarding Requests

- `POST /api/v1/onboarding` - Submit onboarding request
- `GET /api/v1/onboarding` - List requests (admin)
- `GET /api/v1/onboarding/me` - Get user's requests
- `POST /api/v1/onboarding/:id/approve` - Approve & create project (admin)
- `POST /api/v1/onboarding/:id/reject` - Reject (admin)

See [API_DOCUMENTATION.md](./API_DOCUMENTATION.md) for detailed API documentation.

## 🧪 Testing

Run tests:

```bash
npm test
```

Run tests in watch mode:

```bash
npm run test:watch
```

## 🐳 Docker Deployment

### Build Docker image

```bash
docker build -t innersource-backend .
```

### Run Docker container

```bash
docker run -p 5000:5000 --env-file .env innersource-backend
```

### Docker Compose (with other services)

```yaml
version: "3.8"
services:
  backend:
    build: ./backend
    ports:
      - "5000:5000"
    environment:
      - NODE_ENV=production
      - DB_SERVER=${DB_SERVER}
      - DB_NAME=${DB_NAME}
      - DB_USER=${DB_USER}
      - DB_PASSWORD=${DB_PASSWORD}
      - JWT_SECRET=${JWT_SECRET}
    restart: unless-stopped
```

## ☁️ Azure Deployment

### Deploy to Azure App Service

1. Create an Azure App Service:

```bash
az webapp create --resource-group myResourceGroup \
  --plan myAppServicePlan \
  --name innersource-api \
  --runtime "NODE|18-lts"
```

2. Configure app settings:

```bash
az webapp config appsettings set --resource-group myResourceGroup \
  --name innersource-api \
  --settings NODE_ENV=production \
             DB_SERVER=your-server.database.windows.net \
             DB_NAME=innersource_portal \
             JWT_SECRET=your-secret
```

3. Deploy code:

```bash
az webapp deployment source config-zip \
  --resource-group myResourceGroup \
  --name innersource-api \
  --src backend.zip
```

## 🔐 Security Best Practices

1. **Environment Variables**: Never commit `.env` files
2. **JWT Secrets**: Use strong, random secrets in production
3. **Database**: Use connection encryption and firewall rules
4. **HTTPS**: Always use HTTPS in production
5. **Rate Limiting**: Configured to prevent abuse
6. **Input Validation**: All inputs are validated before processing
7. **SQL Injection**: Parameterized queries prevent SQL injection

## 📊 Database Schema

The system uses the following main tables:

- **users** - User accounts and authentication
- **projects** - Project metadata and stats
- **project_owners** - Project ownership mapping
- **project_contributors** - Contributor information
- **project_access_requests** - Access request workflow
- **project_onboard_requests** - Project onboarding workflow
- **project_views** - Project view tracking

See `database/schema.sql` for the complete schema.

## 🔧 Configuration

Key configuration options in `.env`:

| Variable                  | Description             | Default     |
| ------------------------- | ----------------------- | ----------- |
| `NODE_ENV`                | Environment mode        | development |
| `PORT`                    | Server port             | 5000        |
| `DB_SERVER`               | Azure SQL server        | -           |
| `DB_NAME`                 | Database name           | -           |
| `JWT_SECRET`              | JWT signing secret      | -           |
| `GITHUB_TOKEN`            | GitHub API token        | -           |
| `LOG_LEVEL`               | Logging level           | info        |
| `RATE_LIMIT_MAX_REQUESTS` | Max requests per window | 100         |

## 📝 Logging

Logs are written to:

- **Console**: All environments
- **Files** (production only):
  - `logs/error-YYYY-MM-DD.log` - Error logs
  - `logs/combined-YYYY-MM-DD.log` - All logs

Log rotation: 14 days, 20MB per file

## 📚 Documentation

Comprehensive documentation is available in the [`docs/`](./docs/) directory:

- **[Quick Start Guide](./docs/QUICK_START.md)** - Get up and running in 5 minutes
- **[API Documentation](./docs/API_DOCUMENTATION.md)** - Complete API reference with examples
- **[Knowledge Transfer](./docs/KNOWLEDGE_TRANSFER.md)** - Complete technical reference and architecture
- **[Review & Debugging Plan](./docs/REVIEW_DEBUGGING_PLAN.md)** - Testing strategy and troubleshooting

👉 **New to the project?** Start with the [Quick Start Guide](./docs/QUICK_START.md)  
👉 **Need API details?** Check the [API Documentation](./docs/API_DOCUMENTATION.md)  
👉 **Want to understand the architecture?** Read the [Knowledge Transfer](./docs/KNOWLEDGE_TRANSFER.md)

See [docs/README.md](./docs/README.md) for the complete documentation index.

## 🤝 Contributing

1. Follow the existing code structure
2. Use async/await for asynchronous operations
3. Add input validation for all endpoints
4. Write meaningful commit messages
5. Update documentation for API changes
6. Review the [Knowledge Transfer document](./docs/KNOWLEDGE_TRANSFER.md) for best practices

## 📄 License

MIT License

## 👥 Support

For support:

1. Check the [troubleshooting guides](./docs/QUICK_START.md#troubleshooting) in documentation
2. Review the [debugging plan](./docs/REVIEW_DEBUGGING_PLAN.md)
3. Contact the development team or create an issue

---

**Built with ❤️ for InnerSource collaboration**
