# Railway Deployment Guide

This guide will help you deploy the ICSMIS Issues Tracking System on Railway.

## Prerequisites

- Railway account (sign up at https://railway.app)
- GitHub repository with your code
- PostgreSQL database (Railway provides this)

## Deployment Steps

### 1. Create Railway Project

1. Go to https://railway.app
2. Click "New Project"
3. Select "Deploy from GitHub repo"
4. Choose your repository: `yilkalT12/ICSMIS-Issues-Tracking-System`

### 2. Add PostgreSQL Database

1. In your Railway project, click "New"
2. Select "Database"
3. Choose "PostgreSQL"
4. Railway will automatically provide connection details

### 3. Deploy Backend Service

1. Click "New" → "GitHub Repo"
2. Select your repository
3. Set the following:
   - **Service Name**: `icsmis-backend`
   - **Root Directory**: `backend`
   - **Builder**: `Dockerfile`
   - **Dockerfile Path**: `Dockerfile`

4. Add Environment Variables:
   ```
   NODE_ENV=production
   PORT=3000
   DATABASE_URL=${{Postgres.DATABASE_URL}}
   JWT_SECRET=your-super-secret-jwt-key-change-this
   JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-this
   JWT_EXPIRES_IN=1d
   JWT_REFRESH_EXPIRES_IN=7d
   ```

5. Deploy the service

### 4. Deploy Frontend Service

1. Click "New" → "GitHub Repo"
2. Select your repository
3. Set the following:
   - **Service Name**: `icsmis-frontend`
   - **Root Directory**: `frontend`
   - **Builder**: `Dockerfile`
   - **Dockerfile Path**: `Dockerfile`

4. Add Environment Variables:
   ```
   NODE_ENV=production
   PORT=3001
   NEXT_PUBLIC_API_URL=https://your-backend-url.railway.app/api
   ```

5. Deploy the service

### 5. Configure Domain (Optional)

1. Go to your frontend service settings
2. Click "Settings" → "Domains"
3. Click "Generate Domain" to get a Railway subdomain
4. Or add a custom domain

### 6. Run Database Migrations

After deployment, run migrations:

1. Go to your backend service
2. Click "Deploy" → "Run Command"
3. Execute:
   ```bash
   npx prisma migrate deploy
   npx prisma db seed
   ```

## Environment Variables Reference

### Backend Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `NODE_ENV` | Environment mode | `production` |
| `PORT` | Server port | `3000` |
| `DATABASE_URL` | PostgreSQL connection string | `${{Postgres.DATABASE_URL}}` |
| `JWT_SECRET` | JWT signing secret | `your-secret-key` |
| `JWT_REFRESH_SECRET` | Refresh token secret | `your-refresh-secret` |
| `JWT_EXPIRES_IN` | Access token expiry | `1d` |
| `JWT_REFRESH_EXPIRES_IN` | Refresh token expiry | `7d` |

### Frontend Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `NODE_ENV` | Environment mode | `production` |
| `PORT` | Server port | `3001` |
| `NEXT_PUBLIC_API_URL` | Backend API URL | `https://your-backend.railway.app/api` |

## Troubleshooting

### Build Fails

- Check Dockerfile syntax
- Ensure all dependencies are in package.json
- Check build logs in Railway dashboard

### Database Connection Issues

- Verify DATABASE_URL is correctly set
- Ensure PostgreSQL service is running
- Check network connectivity

### Frontend Can't Connect to Backend

- Verify NEXT_PUBLIC_API_URL points to correct backend URL
- Check CORS settings in backend
- Ensure backend is deployed and running

## Monitoring

- View logs in Railway dashboard
- Set up alerts for service failures
- Monitor resource usage

## Scaling

Railway automatically scales based on traffic. You can:

- Add more replicas
- Increase memory/CPU limits
- Use Railway's auto-scaling features

## Support

For issues, check:
- Railway documentation: https://docs.railway.app
- Railway Discord community
- Your application logs
