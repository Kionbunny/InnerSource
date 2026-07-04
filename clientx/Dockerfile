# Use a specific Node version with Alpine for smaller image & Azure compatibility
FROM --platform=linux/amd64 node:18-alpine

# Set working directory
WORKDIR /usr/src/app

# Install necessary dependencies for Alpine
RUN apk add --no-cache \
  python3 \
  make \
  g++ \
  bash

# Copy dependency files first for better Docker cache
COPY package*.json ./

# Install node modules with legacy peer deps support (for React etc.)
RUN npm install --legacy-peer-deps

# Copy rest of the application
COPY . .

# Ensure permissions (helpful in CI/CD or non-root users)
RUN chown -R node:node /usr/src/app

# Use non-root user where possible
USER node

# Expose the port your app will run on
EXPOSE 3000

# Run the app
CMD ["npm", "start"]