# Use the official Python image with correct platform for Azure Linux App Service
FROM --platform=linux/amd64 python:3.8-slim

# Set working directory
WORKDIR /app

# Prevent interactive prompts during package install
ENV DEBIAN_FRONTEND=noninteractive

# Install necessary system dependencies
RUN apt-get update && \
    apt-get install -y --no-install-recommends \
        git \
        build-essential \
        gcc \
        libffi-dev \
        libssl-dev \
        ca-certificates \
        curl \
        gnupg \
    && rm -rf /var/lib/apt/lists/*

# Upgrade pip
RUN pip install --no-cache-dir --upgrade pip

# Copy requirements first for caching
COPY requirements.txt .

# Install Python dependencies
RUN pip install --no-cache-dir -r requirements.txt

# Copy application code
COPY . .

# Ensure main.py is executable and uses UTF-8
ENV PYTHONUNBUFFERED=1
ENV PYTHONDONTWRITEBYTECODE=1

# Run the app
CMD ["python", "main.py"]

# # Use the official Python image as base
# FROM python:3.8-slim

# # Set working directory
# WORKDIR /app

# RUN apt-get update && \
#     apt-get install -y --no-install-recommends \
#     git \
#     build-essential \
#     gcc \
#     libffi-dev \
#     libssl-dev \
#     ca-certificates \
#     curl \
#     gnupg && \
#     rm -rf /var/lib/apt/lists/*


# # Copy only requirements.txt first to leverage Docker layer caching
# COPY requirements.txt .

# # Install Python dependencies
# RUN pip install --no-cache-dir -r requirements.txt

# # Now copy the rest of the code
# COPY . .

# # Run the app
# CMD ["python", "main.py"]
