# Use the official NGINX image as the base with explicit platform target for Azure
FROM --platform=linux/amd64 nginx:1.25-alpine

# Remove default nginx config to prevent conflicts
RUN rm -f /etc/nginx/conf.d/default.conf

# Copy Azure-specific nginx configuration
COPY azure.conf /etc/nginx/conf.d/default.conf

# Create health check directory and endpoint
RUN mkdir -p /usr/share/nginx/html/health \
    && echo "OK" > /usr/share/nginx/html/health/index.html

# Expose port 80 for Azure App Service
EXPOSE 80

# Add health check for Azure App Service warmup probe
HEALTHCHECK --interval=30s --timeout=5s --start-period=60s --retries=3 \
  CMD wget -qO- http://localhost/health || exit 1

# Nginx starts automatically with default CMD
