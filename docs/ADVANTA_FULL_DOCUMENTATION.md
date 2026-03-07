# BidFlux Media Full Project Documentation

## 1. Project summary

BidFlux Media is a full-stack AdTech monetization MVP for mobile app publishers and advertisers. It provides:

- role-based authentication
- developer monetization dashboards
- advertiser campaign management
- admin operations and approval workflows
- a banner ad serving API
- analytics dashboards
- a JavaScript SDK simulator
- PostgreSQL-backed persistence
- Docker local setup
- Render production deployment
- Cloudinary-backed production media uploads

This document explains what was built, how it works, where the code lives, how it was deployed, and what production hardening changes were made.

## 2. Live system information

### Public URLs

- Frontend: `https://advanta-frontend.onrender.com/`
- Backend: `https://advanta-backend-a10z.onrender.com/`
- Backend health: `https://advanta-backend-a10z.onrender.com/health`
- Backend health details: `https://advanta-backend-a10z.onrender.com/health/details`
- GitHub repository: `https://github.com/dsmohiit/BidFlux-Media`

### Observed production status

Verified from deployment checks and user-shared responses:

- backend health endpoint is live
- production mode is enabled
- public signup is disabled
- Cloudinary is enabled
- allowed CORS origin is restricted to the deployed frontend URL
- Cloudinary image delivery is working in production

## 3. Business goal

BidFlux Media helps app publishers monetize their applications and helps advertisers run banner campaigns.

There are 3 core roles:

- `Admin`
- `Developer`
- `Advertiser`

### Developer goals

- register apps
- generate SDK keys and ad unit IDs
- see impressions, clicks, CTR, and revenue
- test ad delivery through the SDK simulator

### Advertiser goals

- create banner campaigns
- upload banner creatives
- set country targeting, CPC bid, budget, and click URL
- review campaign performance

### Admin goals

- view developer and advertiser accounts
- approve or reject apps
- control campaign status
- monitor platform revenue and runtime behavior
- create production user accounts directly

## 4. Tech stack

### Frontend

Path: `frontend/`

- Next.js `15.2.4`
- React `19.0.0`
- Tailwind CSS `3.4.17`
- Chart.js `4.4.9`
- react-chartjs-2 `5.3.0`
- lucide-react `0.511.0`
- react-hot-toast `2.5.1`

Primary frontend package file:

- `C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\frontend\package.json`

### Backend

Path: `backend/`

- Node.js
- Express `4.21.2`
- PostgreSQL client `pg 8.14.1`
- JWT auth via `jsonwebtoken 9.0.2`
- Multer for multipart form handling
- Cloudinary SDK `2.7.0`

Primary backend package file:

- `C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\package.json`

### Database

- PostgreSQL
- schema bootstrapped from SQL at startup
- seed logic handled by backend service code

### Infrastructure / hosting

- Docker local orchestration via `docker-compose.yml`
- Render Blueprint deployment via `render.yaml`
- Cloudinary for production image hosting

## 5. High-level architecture

### Frontend responsibilities

- render login, signup, dashboard, admin, and SDK screens
- store JWT in local storage
- call backend REST API
- show charts, tables, toasts, loaders, and empty states
- hide public signup and demo credentials in production

### Backend responsibilities

- handle auth, role checks, data access, and business logic
- select ads by highest CPC and country match
- track impressions and clicks
- compute developer and platform revenue
- upload banner images to Cloudinary in production
- expose health and monitoring endpoints
- enforce stricter production CORS and signup restrictions

### Database responsibilities

- store users, apps, ad units, campaigns, ads, impressions, clicks, and revenues

## 6. Folder structure

```text
AdVanta/
|-- backend/
|   |-- database/
|   |   |-- schema.sql
|   |-- src/
|   |   |-- config/
|   |   |-- middleware/
|   |   |-- routes/
|   |   |-- services/
|   |   |-- utils/
|   |   |-- seed.js
|   |   |-- server.js
|   |-- uploads/
|   |-- .env.example
|   |-- Dockerfile
|   |-- package.json
|-- frontend/
|   |-- app/
|   |-- components/
|   |-- lib/
|   |-- public/
|   |-- .env.example
|   |-- package.json
|-- docs/
|   |-- screenshots/
|-- docker-compose.yml
|-- render.yaml
|-- README.md
```

## 7. Important file paths

### Root

- `C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\README.md`
- `C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\docker-compose.yml`
- `C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\render.yaml`
- `C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\package.json`

### Backend core files

- `C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\server.js`
- `C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\services\database.js`
- `C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\services\media.js`
- `C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\middleware\auth.js`
- `C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\middleware\monitoring.js`
- `C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\routes\authRoutes.js`
- `C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\routes\developerRoutes.js`
- `C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\routes\advertiserRoutes.js`
- `C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\routes\adminRoutes.js`
- `C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\routes\adRoutes.js`
- `C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\utils\password.js`
- `C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\utils\tokens.js`
- `C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\utils\publicUrl.js`
- `C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\utils\env.js`
- `C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\database\schema.sql`

### Frontend core files

- `C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\frontend\app\layout.js`
- `C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\frontend\app\page.js`
- `C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\frontend\app\(auth)\login\page.js`
- `C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\frontend\app\(auth)\signup\page.js`
- `C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\frontend\app\dashboard\page.js`
- `C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\frontend\app\dashboard\apps\page.js`
- `C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\frontend\app\dashboard\campaigns\page.js`
- `C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\frontend\app\dashboard\admin\page.js`
- `C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\frontend\app\dashboard\sdk-lab\page.js`
- `C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\frontend\components\layout\sidebar.jsx`
- `C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\frontend\components\layout\header.jsx`
- `C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\frontend\components\charts\revenue-chart.jsx`
- `C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\frontend\components\charts\performance-chart.jsx`
- `C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\frontend\lib\api.js`
- `C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\frontend\lib\auth-context.js`

## 8. Core features implemented

### Authentication

- email and password login
- JWT token creation and validation
- role-based route protection
- session persistence in browser local storage
- production option to disable public signup

### Developer dashboard

- app registration
- starter ad unit creation
- ad unit management
- SDK key copy support
- metrics: impressions, clicks, CTR, revenue
- charts for revenue and app performance

### Advertiser dashboard

- campaign creation
- budget and CPC input
- country targeting
- click URL storage
- banner upload
- Cloudinary-backed image storage in production
- status management: active, paused, draft
- campaign performance metrics

### Admin panel

- view developers
- view advertisers
- approve/reject apps
- manage campaign status
- view platform metrics
- create new developer or advertiser accounts directly
- monitoring panel with recent requests and service state

### Ad serving API

- `GET /api/serve-ad`
- selects highest CPC active campaign
- filters by country or `GLOBAL`
- excludes over-budget campaigns
- returns image URL, click URL, advertiser ID, campaign ID, app ID, ad unit ID

### Tracking

- `POST /api/tracking/impression`
- `POST /api/tracking/click`
- updates campaign spend and developer revenue

### Analytics

- developer overview analytics
- advertiser overview analytics
- admin top-app analytics
- line and bar charts in the frontend

### SDK simulation

- script served from backend at `/sdk/advanta-sdk.js`
- SDK Lab UI in frontend
- requests ad, displays banner, tracks impression and click

## 9. Database models

Implemented tables:

- `users`
- `apps`
- `ad_units`
- `campaigns`
- `ads`
- `impressions`
- `clicks`
- `revenues`

Schema file:

- `C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\database\schema.sql`

## 10. Authentication and access control design

### Backend auth flow

- login verifies password against stored PBKDF2 hash
- JWT contains user id, email, role, and name
- authenticated routes use `Authorization: Bearer <token>`
- role enforcement is handled by middleware

### Access rules

- developer routes require role `developer`
- advertiser routes require role `advertiser`
- admin routes require role `admin`

### Production auth hardening

Implemented:

- public signup can be disabled using `DISABLE_PUBLIC_SIGNUP=true`
- signup UI can be hidden using `NEXT_PUBLIC_ALLOW_PUBLIC_SIGNUP=false`
- demo credential UI can be hidden using `NEXT_PUBLIC_SHOW_DEMO_CREDENTIALS=false`
- admin can create production accounts from the dashboard

## 11. CORS and production security behavior

### Development

Allowed origins include:

- `http://localhost:3000`
- `http://127.0.0.1:3000`
- optional `APP_URL`
- optional additional values from `APP_URLS`

### Production

Strict production mode uses:

- `STRICT_PRODUCTION_MODE=true`
- `APP_URL` from deployed frontend URL
- optional additional allowed origins in `APP_URLS`

Current observed allowed origin in production:

- `https://advanta-frontend.onrender.com`

## 12. Monitoring and logging

### Request logging

A monitoring middleware now:

- creates a request id
- logs method, path, status, timing, timestamp, IP, and user agent
- stores recent requests in memory
- returns request id in response header `X-Request-Id`

### Health endpoints

- `GET /health`
- `GET /health/details`

`/health/details` returns:

- environment
- public signup enabled/disabled
- Cloudinary enabled/disabled
- allowed origins
- uptime
- memory usage

### Admin monitoring endpoint

- `GET /api/admin/monitoring`

Admin dashboard monitoring UI displays:

- uptime
- memory usage
- public signup state
- Cloudinary state
- recent request activity

## 13. Cloudinary integration

### Why it was added

Render free instances use ephemeral local storage. Banner uploads needed persistent, externally hosted storage for production use.

### How it works

- production uses Cloudinary when credentials are configured
- local development falls back to `backend/uploads/`
- uploaded campaign banner URLs are stored as full remote URLs in the database

### Required environment variables

- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`
- optional `CLOUDINARY_FOLDER`

### Cloudinary-related code

- `C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\services\media.js`
- `C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\routes\advertiserRoutes.js`

### Verified production state

Production image URL confirmed as Cloudinary-backed through frontend image output.

## 14. Local development setup

### Option A: Docker

Main file:

- `C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\docker-compose.yml`

Services:

- Postgres
- backend
- frontend

### Option B: Manual local run

Backend:

```powershell
cd C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend
copy .env.example .env
npm.cmd install
npm.cmd run dev
```

Frontend:

```powershell
cd C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\frontend
copy .env.example .env.local
npm.cmd install
npm.cmd run dev
```

## 15. Render deployment design

Deployment file:

- `C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\render.yaml`

### Services created

- `advanta-db`
- `advanta-backend`
- `advanta-frontend`

### Render backend config highlights

- Node runtime
- health path `/health`
- `DATABASE_URL` comes from Render PostgreSQL
- `APP_URL` comes from frontend `RENDER_EXTERNAL_URL`
- production signup disabled
- strict production mode enabled
- Cloudinary credentials entered through Render env vars

### Render frontend config highlights

- `NEXT_PUBLIC_API_URL` comes from backend `RENDER_EXTERNAL_URL`
- demo credentials hidden in production
- public signup hidden in production
- app environment set to `production`

## 16. Production hardening changes that were added over time

### Initial build stage

- full MVP backend and frontend scaffolded
- dashboards for 3 roles created
- auth, analytics, ad serving, and SDK simulation implemented
- Docker and PostgreSQL setup added

### Deployment preparation stage

- Render blueprint added
- backend DB startup retries added to solve startup race against Postgres
- Docker compose improved for local resilience

### Media persistence stage

- Cloudinary upload flow added
- local upload fallback retained for development
- production auto seed turned off

### Auth and security hardening stage

- production demo credentials hidden from UI
- production public signup disabled
- admin-only account creation added
- stricter production CORS added
- monitoring and request logging added

## 17. Known live-production behaviors

### Expected behavior

- `GET /` on backend returns route-not-found JSON
- `GET /health` returns status JSON
- `GET /health/details` returns expanded runtime info
- Cloudinary image URLs are proxied through Next.js image optimization on the frontend

### Current expected production user flow

- users do not create accounts publicly
- admin logs in and creates developer/advertiser accounts
- users then sign in normally

## 18. Validation performed during development

Verified locally in this workspace:

- backend dependency installs completed
- frontend dependency installs completed
- frontend production build completed successfully
- backend route syntax checks completed successfully

Verified from deployed behavior via user-shared responses:

- Render backend is live
- `/health` is healthy
- `/health/details` shows production flags correctly
- Cloudinary is active
- CORS is restricted to deployed frontend

## 19. Commit and versioning notes

### Important limitation

A full local Git history could not be extracted from this coding environment because the `git` executable was not available in the shell at documentation time.

Observed shell error:

- `git : The term 'git' is not recognized ...`

### What is known from deployment history

A Render deployment event was observed with the commit message:

- `Add Cloudinary uploads and disable production auto seed`

For the complete authoritative commit history, use:

- GitHub repo commits page: `https://github.com/dsmohiit/BidFlux-Media/commits/main`

## 20. Git push process

To push future local changes:

```powershell
cd C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta
git add .
git commit -m "Your commit message"
git push origin main
```

## 21. Recommended next improvements

Recommended next engineering steps:

- custom domain setup
- password reset flow
- email verification
- audit log persistence in database
- structured external monitoring via Sentry / Better Stack / Axiom / Logtail
- rate limiting on auth endpoints
- stronger admin account provisioning workflow
- persistent analytics export and CSV download

## 22. Final state summary

BidFlux Media is now a working deployed MVP with:

- role-based auth
- dashboards for admin, developer, and advertiser
- app registration
- ad unit generation
- campaign creation
- Cloudinary media hosting in production
- ad delivery and tracking
- analytics charts
- Render deployment
- production-safe signup restrictions
- stricter CORS
- admin-created accounts
- lightweight monitoring and logging

The project is suitable as:

- MVP demo product
- portfolio project
- internal prototype for a larger ad monetization platform
- base code for future production hardening