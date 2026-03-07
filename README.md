# BidFulx Media

BidFulx Media is an ad monetization platform built with:

- `frontend/` -> Next.js + Tailwind CSS dashboard
- `backend/` -> Node.js + Express REST API
- `PostgreSQL` -> data storage
- `JWT` -> email/password authentication
- `Docker` -> hosting-ready local setup

It includes 3 user roles:

- `Admin` -> platform owner controls apps, users, campaigns, and platform health
- `Developer` -> app publisher registers apps, gets SDK keys, views earnings
- `Advertiser` -> brand user creates campaigns, uploads banners, tracks spend

## Screenshots

### Login
![Login screenshot](./docs/screenshots/login-page.svg)

### Developer dashboard
![Developer screenshot](./docs/screenshots/developer-dashboard.svg)

### Advertiser dashboard
![Advertiser screenshot](./docs/screenshots/advertiser-dashboard.svg)

### Admin dashboard
![Admin screenshot](./docs/screenshots/admin-dashboard.svg)

## Project structure

```text
BidFulx Media/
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
|   |-- Dockerfile
|   |-- package.json
|   |-- tailwind.config.js
|-- docs/
|   |-- screenshots/
|-- docker-compose.yml
|-- package.json
|-- README.md
```

## Features

### Authentication

- Email + password signup/login
- JWT-based auth
- Role-based protected dashboard layout

### Developer dashboard

- Register a new app
- Auto-generate SDK key and ad unit ID
- View impressions, clicks, CTR, revenue
- Copy SDK key button
- Manage multiple ad units per app

### Advertiser dashboard

- Create campaigns with banner upload
- Set budget, CPC bid, target country, click URL
- Pause, activate, or move campaigns to draft
- View impressions, clicks, CTR, and spend

### Admin panel

- View developers and advertisers
- Approve/reject apps
- Control campaign status
- View platform revenue summary and top apps

### Ad delivery API

- `GET /api/serve-ad?adUnitId=...&country=...`
- Returns the highest CPC active campaign that matches target country
- Excludes paused/draft or over-budget campaigns
- Tracks impressions and clicks with dedicated endpoints

### SDK simulation

- Backend serves a simple SDK script at `http://localhost:5000/sdk/bidfulx-media-sdk.js`
- Frontend includes an `SDK Lab` page to test ad fetching and preview rendering
- Tracks impression automatically and click on banner tap

## Sample credentials

These are inserted automatically when backend seeding runs:

- `Admin`
  - Email: `admin@bidfulxmedia.com`
  - Password: `Admin@123`
- `Developer`
  - Email: `developer@bidfulxmedia.com`
  - Password: `Developer@123`
- `Advertiser`
  - Email: `advertiser@bidfulxmedia.com`
  - Password: `Advertiser@123`

## Step-by-step setup for Windows

### 1. Install requirements

Install these first:

- [Node.js LTS](https://nodejs.org/)
- [PostgreSQL](https://www.postgresql.org/download/windows/)
- Optional: [Docker Desktop](https://www.docker.com/products/docker-desktop/)

Check versions in a terminal:

```powershell
node -v
npm.cmd -v
psql --version
```

Note:
If PowerShell blocks `npm`, use `npm.cmd` instead.

### 2. Setup the database

Open `psql` or pgAdmin and create a database named `advanta`.

```sql
CREATE DATABASE advanta;
```

The backend automatically creates tables from `backend/database/schema.sql` when it starts.

### 3. Setup backend

```powershell
cd C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend
copy .env.example .env
npm.cmd install
npm.cmd run dev
```

The backend runs at:

- `http://localhost:5000`

Important:
With `AUTO_SEED=true`, starter users, apps, ad units, campaigns, impressions, clicks, and revenue are inserted automatically on first run.

### 4. Setup frontend

Open a second terminal:

```powershell
cd C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\frontend
copy .env.example .env.local
npm.cmd install
npm.cmd run dev
```

The frontend runs at:

- `http://localhost:3000`

### 5. Test login

1. Open `http://localhost:3000`
2. Click `Open dashboard`
3. Use one of the sample credentials above
4. Confirm role-specific navigation changes based on the user you choose

### 6. Test ad serving

Use the seeded ad unit:

- `adunit_focusflow_home_banner`

Open this URL in a browser:

```text
http://localhost:5000/api/serve-ad?adUnitId=adunit_focusflow_home_banner&country=IN
```

You should receive JSON with:

- `imageUrl`
- `clickUrl`
- `advertiserId`
- `campaignId`
- `appId`
- `adUnitId`

Then test the SDK simulator:

1. Sign in as Developer or Admin
2. Open `SDK Lab`
3. Keep `adunit_focusflow_home_banner`
4. Click `Load sample ad`
5. Confirm the preview loads and impression tracking is recorded

## Useful API endpoints

### Auth

- `POST /api/auth/signup`
- `POST /api/auth/login`
- `GET /api/auth/me`

### Developer

- `GET /api/developer/overview`
- `GET /api/developer/apps`
- `POST /api/developer/apps`
- `POST /api/developer/ad-units`

### Advertiser

- `GET /api/advertiser/overview`
- `GET /api/advertiser/campaigns`
- `POST /api/advertiser/campaigns`
- `PATCH /api/advertiser/campaigns/:id/status`

### Admin

- `GET /api/admin/overview`
- `GET /api/admin/developers`
- `GET /api/admin/advertisers`
- `GET /api/admin/apps`
- `PATCH /api/admin/apps/:id/status`
- `GET /api/admin/campaigns`
- `PATCH /api/admin/campaigns/:id/status`

### Ad delivery and tracking

- `GET /api/serve-ad`
- `POST /api/tracking/impression`
- `POST /api/tracking/click`
- `GET /sdk/bidfulx-media-sdk.js`

## Docker setup

If you prefer Docker:

```powershell
cd C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta
docker compose up --build
```

Services:

- Frontend -> `http://localhost:3000`
- Backend -> `http://localhost:5000`
- PostgreSQL -> `localhost:5432`

## Notes for beginners

- Create `.env` from `.env.example` in `backend/`
- Create `.env.local` from `.env.example` in `frontend/`
- Start backend before frontend
- The backend auto-seeds data only when the database is empty
- Uploaded campaign banners use Cloudinary when configured, and fall back to `backend/uploads/` only for local development

## Future improvements

- Better country/device targeting
- Real billing and advertiser wallet management
- More ad formats: interstitial, native, rewarded
- Stronger analytics filters and CSV export


## Render deployment

This project is ready for [Render](https://render.com/) deployment with the included [render.yaml](C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\render.yaml).

### What Render will create

- `advanta-db` -> managed PostgreSQL database
- `advanta-backend` -> public Node.js API service
- `advanta-frontend` -> public Next.js frontend service

### Deployment steps

1. Push this `AdVanta` folder to a GitHub repository.
2. Sign in to Render.
3. Click `New +` -> `Blueprint`.
4. Connect your GitHub repository.
5. Render will detect `render.yaml` automatically.
6. Click `Apply` to create the database, backend, and frontend.
7. Wait for all services to finish building.
8. Open the frontend Render URL.
9. Test backend health using `/health` on the backend Render URL.

### Important deployment notes

- The frontend gets `NEXT_PUBLIC_API_URL` automatically from the backend service URL.
- The backend gets `DATABASE_URL` automatically from the Render PostgreSQL instance.
- Production `AUTO_SEED` is now `false` in `render.yaml`.
- If your current Render database already has demo users, they will stay there.
- If you ever create a brand-new production database, seed it manually one time with `npm run seed` before turning public traffic on.
- Set these Cloudinary environment variables in Render when prompted:
  - `CLOUDINARY_CLOUD_NAME`
  - `CLOUDINARY_API_KEY`
  - `CLOUDINARY_API_SECRET`
  - `CLOUDINARY_FOLDER` is already set to `bidfulx-media`
- Uploaded banner image URLs use Cloudinary in production when those values are set.

### After deploy, test these

- Frontend login page
- Backend `/health`
- Demo login with seeded credentials
- Developer app registration
- Advertiser campaign creation
- Admin app approval
- SDK Lab ad preview

### Free plan note

Render free services are good for MVP demos, but they can sleep after inactivity. For a smoother demo, upgrade the frontend and backend services to a paid plan inside Render.
## Push updates to GitHub

Now that the Cloudinary and production seeding changes are ready, push them with:

```powershell
cd C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta
git add .
git commit -m "Add Cloudinary uploads and disable production auto seed"
git push origin main
```

After GitHub updates, Render will redeploy automatically if auto-deploy is enabled.
## Production hardening

The project now includes these production-safe behaviors:

- Public signup can be disabled with `DISABLE_PUBLIC_SIGNUP=true`
- Demo credentials can be hidden with `NEXT_PUBLIC_SHOW_DEMO_CREDENTIALS=false`
- Frontend signup links can be disabled with `NEXT_PUBLIC_ALLOW_PUBLIC_SIGNUP=false`
- Backend CORS is locked to `APP_URL` and optional extra values in `APP_URLS`
- Admins can create developer and advertiser accounts from the Admin panel
- Backend exposes `GET /health/details` for lightweight runtime checks
- Admins can view recent request activity from the Admin panel monitoring section

### Render production settings

The included `render.yaml` now deploys production with:

- `AUTO_SEED=false`
- `DISABLE_PUBLIC_SIGNUP=true`
- `STRICT_PRODUCTION_MODE=true`
- `NEXT_PUBLIC_SHOW_DEMO_CREDENTIALS=false`
- `NEXT_PUBLIC_ALLOW_PUBLIC_SIGNUP=false`

### Manual Git push for this update

```powershell
cd C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta
git add .
git commit -m "Harden production auth, CORS, and monitoring"
git push origin main
```