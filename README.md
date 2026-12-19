# ICSMIS Issues Tracking and Management System

A comprehensive web-based system for tracking, managing, and resolving issues across government institutions in Sierra Leone.

## Project Structure

```
ICSMIS Issues Tracking System/
├── backend/                 # NestJS backend API
│   ├── src/
│   │   ├── auth/           # Authentication module
│   │   ├── users/          # User management
│   │   ├── issues/         # Issue management
│   │   ├── workflow/       # Workflow engine
│   │   ├── development/    # Development tracking
│   │   ├── verification/   # Verification module
│   │   ├── reports/        # Report generation
│   │   ├── notifications/  # Notification system
│   │   ├── audit/          # Audit logging
│   │   ├── health/         # Health checks
│   │   ├── institutions/   # Institution management
│   │   ├── departments/    # Department management
│   │   ├── modules/        # ICSMIS modules
│   │   └── prisma/         # Database service
│   ├── prisma/
│   │   └── schema.prisma   # Database schema
│   └── package.json
├── frontend/               # NextJS frontend
│   ├── app/               # NextJS app directory
│   │   ├── (dashboard)/   # Dashboard pages
│   │   ├── login/         # Login page
│   │   └── page.tsx       # Home page
│   ├── components/        # React components
│   │   ├── ui/           # UI components
│   │   └── layout/       # Layout components
│   ├── lib/              # Utility libraries
│   ├── hooks/            # Custom hooks
│   └── package.json
└── README.md
```

## Features

### Backend (NestJS)
- **Authentication**: JWT-based authentication with refresh tokens
- **Role-Based Access Control**: 8 user roles with granular permissions
- **Issue Management**: Complete CRUD operations with workflow
- **Workflow Engine**: State machine for issue lifecycle
- **Development Tracking**: Progress updates and status management
- **Verification**: Solution verification and approval
- **Reports**: Excel and PDF report generation
- **Notifications**: Real-time notifications via WebSockets
- **Audit Logging**: Complete activity tracking
- **File Uploads**: Attachment management with multer

### Frontend (NextJS)
- **Modern UI**: Built with TailwindCSS and shadcn/ui
- **Responsive Design**: Mobile-first approach
- **Dashboard**: Real-time statistics and overview
- **Issue Management**: Create, view, and manage issues
- **User Management**: Admin user management
- **Institution Management**: Government institution management
- **Reports**: Report generation and export
- **Settings**: User profile and preferences

## Prerequisites

- Node.js 18+ and npm
- PostgreSQL 14+
- Git

## Installation

### Backend Setup

1. **Navigate to backend directory**
   ```bash
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` with your configuration:
   ```env
   DATABASE_URL="postgresql://user:password@localhost:5432/icsmis_db"
   JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"
   JWT_REFRESH_SECRET="your-super-secret-refresh-key-change-this-in-production"
   JWT_EXPIRES_IN="15m"
   JWT_REFRESH_EXPIRES_IN="7d"
   PORT=3000
   FRONTEND_URL="http://localhost:3001"
   ```

4. **Set up database**
   ```bash
   npx prisma migrate dev
   npx prisma db seed
   ```

5. **Start the backend**
   ```bash
   npm run start:dev
   ```

   The API will be available at `http://localhost:3000`
   API Documentation: `http://localhost:3000/api/docs`

### Frontend Setup

1. **Navigate to frontend directory**
   ```bash
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   Create `.env.local`:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:3000/api
   NEXT_PUBLIC_SOCKET_URL=http://localhost:3000
   ```

4. **Start the frontend**
   ```bash
   npm run dev
   ```

   The application will be available at `http://localhost:3001`

## Default Credentials

After running the seed script, you can login with:

- **System Admin**: admin@icsmis.sl / Admin@123
- **Project Manager**: pm@icsmis.sl / PM@123
- **Commissioner**: commissioner@icsmis.sl / Commissioner@123

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/refresh` - Refresh access token
- `POST /api/auth/logout` - User logout

### Issues
- `GET /api/issues` - Get all issues
- `POST /api/issues` - Create new issue
- `GET /api/issues/:id` - Get issue by ID
- `PATCH /api/issues/:id` - Update issue
- `DELETE /api/issues/:id` - Delete issue
- `GET /api/issues/dashboard/stats` - Dashboard statistics

### Users
- `GET /api/users` - Get all users
- `POST /api/users` - Create new user
- `GET /api/users/:id` - Get user by ID
- `PATCH /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

### Institutions
- `GET /api/institutions` - Get all institutions
- `POST /api/institutions` - Create new institution
- `GET /api/institutions/:id` - Get institution by ID
- `PATCH /api/institutions/:id` - Update institution
- `DELETE /api/institutions/:id` - Delete institution

### Reports
- `GET /api/reports/all` - All issues report
- `GET /api/reports/solved` - Solved issues report
- `GET /api/reports/unsolved` - Unsolved issues report
- `GET /api/reports/by-institution` - By institution report
- `GET /api/reports/by-module` - By module report
- `GET /api/reports/by-priority` - By priority report
- `GET /api/reports/overdue` - Overdue issues report
- `GET /api/reports/monthly` - Monthly summary report
- `GET /api/reports/:type/export/excel` - Export to Excel
- `GET /api/reports/:type/export/pdf` - Export to PDF

## User Roles

1. **System Administrator** - Full system access
2. **Project Manager** - Project oversight and management
3. **Commissioner** - High-level oversight
4. **Customer Team** - Customer support and issue submission
5. **ICSMIS User** - Issue submission and tracking
6. **Developer** - Issue resolution and development
7. **Verifier** - Solution verification
8. **Auditor** - Read-only access for auditing

## Workflow

Issues follow this workflow:
1. **Submitted** → **Under Review** → **Approved/Rejected**
2. **Approved** → **Assigned** → **In Progress**
3. **In Progress** → **Pending Verification** → **Verified**
4. **Verified** → **Closed**

## Development

### Backend Development
```bash
cd backend
npm run start:dev    # Start with hot reload
npm run build        # Build for production
npm run lint         # Run ESLint
```

### Frontend Development
```bash
cd frontend
npm run dev          # Start development server
npm run build        # Build for production
npm run lint         # Run ESLint
```

## Database Schema

The system uses PostgreSQL with Prisma ORM. Key models:
- **User** - User accounts and profiles
- **Role** - User roles and permissions
- **Institution** - Government institutions
- **Department** - Departments within institutions
- **ICSMISModule** - ICSMIS system modules
- **Issue** - Issue tracking and management
- **IssueStatusHistory** - Issue status changes
- **IssueProgress** - Development progress updates
- **IssueVerification** - Solution verification
- **IssueComment** - Issue comments
- **IssueAttachment** - File attachments
- **Notification** - User notifications
- **IssueActivityLog** - Audit trail

## Security

- JWT-based authentication
- Role-based access control
- Password hashing with bcrypt
- Rate limiting with @nestjs/throttler
- CORS configuration
- Helmet security headers
- Input validation with class-validator

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

This project is licensed under the MIT License.

## Support

For support and questions, please contact the ICSMIS development team.
