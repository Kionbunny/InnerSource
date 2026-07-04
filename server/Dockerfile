# Use the official nodejs Alpine image as a base
# FROM node:14-alpine
FROM --platform=linux/amd64 node:18-alpine
# Install netcat for database connection check
RUN apk add --no-cache netcat-openbsd
 
# Setup a working directory in the container
WORKDIR /usr/src/app
 
#Copy package.json and package.lock.json files into the working directory
COPY package*.json ./
 
# Install all dependencies
RUN npm install
 
# Copy all application code to the working directory
COPY . .
 
# Expose the port the app run on
EXPOSE 8090
 
# command to run the application
CMD ["npm", "start"]