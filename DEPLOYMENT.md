# Railway Deployment Guide

## Prerequisites

1. **Railway Account**: Sign up at [railway.app](https://railway.app)
2. **GitHub Repository**: Push your code to GitHub
3. **PostgreSQL Database**: Railway provides PostgreSQL as a service

## Deployment Steps

### 1. Deploy Backend

1. **Create Backend Service**:
   - Go to Railway Dashboard
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Choose your repository
   - Select the `backend` folder as root directory

2. **Set Environment Variables**:
   ```
   DATABASE_URL=<your-postgresql-connection-string>
   JWT_SECRET=<your-jwt-secret>
   JWT_REFRESH_SECRET=<your-jwt-refresh-secret>
   JWT_EXPIRES_IN=15m
   JWT_REFRESH_EXPIRES_IN=7d
   PORT=3000
   NODE_ENV=production
   UPLOAD_DIR=./uploads
   MAX_FILE_SIZE=10485760
   FRONTEND_URL=<your-frontend-url>
   ```

3. **Deploy Database**:
   - In Railway Dashboard, add a PostgreSQL service
   - Copy the connection string to `DATABASE_URL`

4. **Run Database Migrations**:
   - After deployment, run migrations:
   ```bash
   npx prisma migrate deploy
   npx prisma generate
   ```

### 2. Deploy Frontend

1. **Create Frontend Service**:
   - Go to Railway Dashboard
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Choose your repository
   - Select the `frontend` folder as root directory

2. **Set Environment Variables**:
   ```
   NEXT_PUBLIC_API_URL=<your-backend-url>/api
   NEXT_PUBLIC_SOCKET_URL=<your-backend-url>
   ```

3. **Deploy**:
   - Railway will automatically build and deploy

### 3. Configure CORS

Update the backend `.env` file:
```
FRONTEND_URL=<your-frontend-url>
```

### 4. Database Setup

1. **Create PostgreSQL Service**:
   - In Railway Dashboard, click "New Service"
   - Select "Database" → "PostgreSQL"
   - Railway will provide connection details

2. **Run Migrations**:
   ```bash
   cd backend
   npx prisma migrate deploy
   npx prisma generate
   ```

3. **Seed Database** (optional):
   ```bash
   npm run prisma:seed
   ```

## Environment Variables Reference

### Backend (.env)
- `DATABASE_URL`: PostgreSQL connection string
- `JWT_SECRET`: Secret key for JWT tokens
- `JWT_REFRESH_SECRET`: Secret key for refresh tokens
- `JWT_EXPIRES_IN`: JWT token expiration time
- `JWT_REFRESH_EXPIRES_IN`: Refresh token expiration time
- `PORT`: Server port (default: 3000)
- `NODE_ENV`: Environment (development/production)
- `UPLOAD_DIR`: Directory for file uploads
- `MAX_FILE_SIZE`: Maximum file size in bytes
- `FRONTEND_URL`: Frontend URL for CORS

### Frontend (.env.local)
- `NEXT_PUBLIC_API_URL`: Backend API URL
- `NEXT_PUBLIC_SOCKET_URL`: Backend WebSocket URL

## Troubleshooting

### Build Fails
- Check if all dependencies are installed
- Verify Node.js version compatibility
- Check build logs in Railway dashboard

### Database Connection Issues
- Verify DATABASE_URL is correct
- Check if PostgreSQL service is running
- Ensure migrations are applied

### CORS Errors
- Verify FRONTEND_URL is set correctly
- Check backend CORS configuration
- Ensure frontend URL matches exactly

### File Upload Issues
- Check UPLOAD_DIR permissions
- Verify MAX_FILE_SIZE setting
- Ensure uploads directory exists

## Monitoring

- **Logs**: View logs in Railway dashboard
- **Metrics**: Monitor CPU, memory, and network usage
- **Health Checks**: Railway provides automatic health checks

## Scaling

Railway automatically scales based on traffic. You can:
- Add more instances
- Configure auto-scaling
- Monitor resource usage

## Security

- Use strong JWT secrets
- Enable HTTPS (Railway provides this automatically)
- Regularly update dependencies
- Monitor for security vulnerabilities
