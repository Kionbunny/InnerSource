#!/bin/bash

# Script to kill process using port 5000
# Useful when you get EADDRINUSE error

PORT=5000

echo "Checking for processes using port $PORT..."

PID=$(lsof -ti:$PORT)

if [ -z "$PID" ]; then
    echo "✓ Port $PORT is free"
    exit 0
else
    echo "Found process $PID using port $PORT"
    echo "Killing process $PID..."
    kill -9 $PID
    
    # Verify it's killed
    sleep 1
    NEW_PID=$(lsof -ti:$PORT)
    
    if [ -z "$NEW_PID" ]; then
        echo "✓ Port $PORT is now free"
        echo "You can now run: npm run dev"
        exit 0
    else
        echo "✗ Failed to free port $PORT"
        exit 1
    fi
fi
