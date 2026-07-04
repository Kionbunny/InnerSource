# Azure Multi-Container Deployment Guide

## Overview

This configuration deploys the InnerSource Portal to Azure App Service using a 3-container setup with an nginx sidecar as the reverse proxy.

## Architecture

```
Azure App Service (Port 80)
    ↓
nginx sidecar (container: nginx)
    ├─→ Frontend (innersource-portal-frontend:3000) - React SPA
    └─→ Backend (innersource-portal-backend:8090) - Node API
```

## Files Created

### 1. `docker-compose.azure.yml`
Azure-specific Docker Compose file defining three services:
- **Backend**: Node API running in file-only mode (`DATABASE_DISABLED=true`)
- **Frontend**: React SPA with nginx serving static assets
- **Nginx sidecar**: Reverse proxy exposed on port 80

### 2. `nginx/azure.conf`
Nginx configuration for the sidecar that:
- Routes `/` to frontend container
- Routes `/api/` to backend container
- Handles `/login` and `/login/callback` for Okta authentication
- Provides `/health` endpoint for Azure warmup probes

### 3. `nginx/Dockerfile`
Builds the nginx sidecar image:
- Based on `nginx:1.25-alpine` for linux/amd64
- Copies `azure.conf` as the default configuration
- Includes health check endpoint
- Optimized for Azure App Service

## Environment Variables Required

The `docker-compose.azure.yml` expects these environment variables:

- `REGISTRY_URL`: ACR login server (e.g., `innersourceportalprod.azurecr.io`)
- `BACKEND_TAG`: Backend image tag (e.g., `v2.2.1`)
- `FRONTEND_TAG`: Frontend image tag (e.g., `v2.5.1`)
- `NGINX_TAG`: Nginx image tag (e.g., `v2.0`)

## Azure App Service Settings

Configure these settings in Azure Portal or via Azure CLI:

```bash
az webapp config appsettings set \
  --name <webapp-name> \
  --resource-group <resource-group> \
  --settings \
    WEBSITES_PORT=80 \
    WEBSITES_ENABLE_APP_SERVICE_STORAGE=false \
    WEBSITES_CONTAINER_START_TIME_LIMIT=600 \
    REGISTRY_URL=innersourceportalprod.azurecr.io \
    BACKEND_TAG=v2.2.1 \
    FRONTEND_TAG=v2.5.1 \
    NGINX_TAG=v2.0
```

## Deployment Steps

### 1. Build and Push Images to ACR

```bash
# Login to ACR
az acr login --name innersourceportalprod

# Build and push backend
docker build --platform linux/amd64 -t innersourceportalprod.azurecr.io/isp-backend:v2.2.1 ./server
docker push innersourceportalprod.azurecr.io/isp-backend:v2.2.1

# Build and push frontend
docker build --platform linux/amd64 -t innersourceportalprod.azurecr.io/isp-frontend:v2.5.1 -f ./clientx/Dockerfile.prod ./clientx
docker push innersourceportalprod.azurecr.io/isp-frontend:v2.5.1

# Build and push nginx
docker build --platform linux/amd64 -t innersourceportalprod.azurecr.io/react-nginx:v2.0 ./nginx
docker push innersourceportalprod.azurecr.io/react-nginx:v2.0
```

### 2. Configure Azure Web App

```bash
az webapp config container set \
  --name <webapp-name> \
  --resource-group <resource-group> \
  --multicontainer-config-type compose \
  --multicontainer-config-file docker-compose.azure.yml
```

### 3. Restart the Web App

```bash
az webapp restart \
  --name <webapp-name> \
  --resource-group <resource-group>
```

## Verification

After deployment, verify:

1. **Health endpoint**: `https://<webapp-name>.azurewebsites.net/health` should return "healthy"
2. **Frontend**: `https://<webapp-name>.azurewebsites.net/` should load the React SPA
3. **Backend API**: `https://<webapp-name>.azurewebsites.net/api/health` should return backend health status
4. **Authentication**: Login flow via Okta should work correctly

## Troubleshooting

### Check Container Logs

```bash
# View all container logs
az webapp log tail --name <webapp-name> --resource-group <resource-group>

# View specific container logs
az webapp log download --name <webapp-name> --resource-group <resource-group>
```

### Common Issues

1. **502 Bad Gateway**: Check if all containers started successfully
2. **Host not found**: Verify service names in `azure.conf` match `docker-compose.azure.yml`
3. **Slow startup**: Increase `WEBSITES_CONTAINER_START_TIME_LIMIT`
4. **Authentication issues**: Verify Okta environment variables are correctly set

## Local Testing

Test the Azure configuration locally before deploying:

```bash
# Set environment variables
export REGISTRY_URL=innersourceportalprod.azurecr.io
export BACKEND_TAG=v2.2.1
export FRONTEND_TAG=v2.5.1
export NGINX_TAG=v2.0

# Run with Azure compose file
docker-compose -f docker-compose.azure.yml up
```

Access locally at `http://localhost`

## Notes

- Database is disabled in Azure (`DATABASE_DISABLED=true`); backend uses file-based storage
- All container-to-container communication uses Docker service names
- Only the nginx sidecar exposes port 80 to Azure
- Frontend and backend are internal-only containers
