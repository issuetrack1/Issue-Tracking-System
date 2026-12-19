#!/bin/bash

# Railway deployment script for ICSMIS Issues Tracking System
# This script runs migrations and seeds the database

echo "Starting Railway deployment..."

# Run Prisma migrations
echo "Running Prisma migrations..."
npx prisma migrate deploy

# Run Prisma seed
echo "Running Prisma seed..."
npx prisma db seed

echo "Deployment completed successfully!"
