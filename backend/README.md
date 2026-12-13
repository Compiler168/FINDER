# Finder Job Portal — Backend API

Node.js, Express.js, and MongoDB (Mongoose) backend powering **Finder**, featuring JWT authentication with token revocation, bcrypt password hashing, strict role-based access control (`seeker`, `employer`, `admin`), rate limiting, Helmet security headers, and automated seeding.

## Architecture

- `src/config/`: Environment validation (`env.js`) and Mongoose connection + JSON normalizer (`db.js`)
- `src/models/`: `User`, `Company`, `Category`, `Job`, `Application`, `SavedJob`, `Notification`, `Report`, `ContactMessage`, `RevokedToken`
- `src/middleware/`: JWT authentication & revocation check (`auth.js`), server-side validation (`validate.js`), rate limiters (`rateLimit.js`), centralized error handler (`errorHandler.js`)
- `src/controllers/` & `src/routes/`: Modular REST resources under `/api/*`
- `src/utils/seed.js`: Idempotent initial data seeder (only seeds if `users` collection is empty)

## Environment Variables (`backend/.env`)

Copy `backend/.env.example` to `backend/.env`:

- `PORT` — API server port (default `5000`)
- `MONGODB_URI` — MongoDB / MongoDB Atlas connection string
- `JWT_SECRET` — Strong random secret (required in `production`)
- `JWT_EXPIRES_IN` — JWT expiry (default `7d`)
- `CORS_ORIGIN` — Comma-separated allowed frontend origins
- `ALLOW_DEMO_LOGIN` — Set `false` in strict production to disable `/api/auth/demo`
- `USE_IN_MEMORY_DB` — Set `true` only for local dev testing without a running MongoDB server

## REST API Endpoints

### Health
- `GET /api/health` — Service & DB connectivity check

### Authentication & Profile (`/api/auth`)
- `POST /api/auth/register` — Register `seeker` or `employer` (blocks `admin` signup with `403`)
- `POST /api/auth/login` — Authenticate email + bcrypt password and return JWT
- `POST /api/auth/demo` — Issue JWT for seeded demo account (`seeker` | `employer` | `admin`)
- `POST /api/auth/logout` — Revoke current JWT `jti` (`RevokedToken` TTL store)
- `GET /api/auth/me` — Get authenticated user profile
- `PUT /api/auth/me` — Update seeker/user profile, skills, education, experience, projects, CV metadata
- `POST /api/auth/forgot-password` — Generate SHA-256 hashed 15-minute reset token
- `POST /api/auth/reset-password` — Reset password and invalidate prior sessions (`tokenVersion`)

### Jobs (`/api/jobs`)
- `GET /api/jobs` — Search & filter jobs (`q`, `category`, `location`, `type`, `workMode`, `experienceLevel`, `minSalary`, `sort`, `page`, `limit`). Public/Seekers see `Active` jobs only.
- `GET /api/jobs/:id` — Get job detail (non-Active restricted to owner employer or admin)
- `POST /api/jobs` — Employer creates job (`Pending Approval`, notifies admins)
- `PATCH /api/jobs/:id` — Owner employer updates job or closes/resubmits (blocks self-approval to `Active`)

### Companies & Categories
- `GET /api/companies` / `GET /api/companies/:id` — Public company directory & open roles
- `PATCH /api/companies/:id` — Owner employer updates company profile
- `GET /api/categories` — Public category list

### Applications & Saved Jobs
- `GET /api/applications/mine` — Seeker applications
- `GET /api/applications/employer` — Employer company applicants + candidate profiles
- `POST /api/applications` — Seeker submits application (duplicate-protected, updates `applicantsCount`, notifies employer)
- `PATCH /api/applications/:id/status` — Owner employer or admin updates stage & notifies candidate
- `DELETE /api/applications/:id` — Seeker withdraws application
- `GET /api/saved-jobs` — Seeker saved job IDs
- `POST /api/saved-jobs/:jobId/toggle` — Toggle saved job

### Notifications, Reports & Contact
- `GET /api/notifications` — List notifications for signed-in user
- `PATCH /api/notifications/:id/read` / `PATCH /api/notifications/read-all` — Mark read
- `POST /api/reports` — Report job, company, or account (notifies admins)
- `POST /api/contact` — Submit contact/support message

### Admin Console (`/api/admin` — strictly `admin` role required)
- `GET /api/admin/overview` — Full users, companies, jobs, applications, categories, reports, and stats
- `PATCH /api/admin/jobs/:id/moderate` — Approve (`Active`), `Rejected`, `Closed`, or `Pending Approval`
- `DELETE /api/admin/jobs/:id` — Delete job + cascade applications/saved jobs
- `PATCH /api/admin/users/:id/status` — Toggle `Active` / `Suspended` (revokes suspended tokens)
- `PATCH /api/admin/companies/:id/verify` — Toggle company verification badge
- `POST /api/admin/categories` / `DELETE /api/admin/categories/:id` — Manage categories
- `PATCH /api/admin/reports/:id` — Resolve or dismiss reports
