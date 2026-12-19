#!/bin/sh

# Railway startup script for ICSMIS Issues Tracking System
# This script runs migrations and seeds the database before starting the application

echo "Starting ICSMIS Issues Tracking System..."

# Run Prisma migrations
echo "Running Prisma migrations..."
npx prisma migrate deploy

# Run Prisma seed
echo "Running Prisma seed..."
npx prisma db seed

# Start the application
echo "Starting NestJS application..."
exec node dist/src/main.js
