# BidFlux Media Project Report

## Executive Summary

BidFlux Media is a production-deployed AdTech monetization MVP built to connect three parties in one platform:

- app developers who want to monetize traffic
- advertisers who want to run banner campaigns
- platform administrators who need approval controls, visibility, and operational oversight

The system is live as a full-stack web application with separate frontend and backend services, PostgreSQL persistence, Cloudinary-backed media uploads, and production deployment on Render.

Live URLs:

- Frontend: https://advanta-frontend.onrender.com/
- Backend: https://advanta-backend-a10z.onrender.com/
- Health: https://advanta-backend-a10z.onrender.com/health
- Health details: https://advanta-backend-a10z.onrender.com/health/details
- GitHub repository: https://github.com/dsmohiit/BidFlux-Media

## Product Goal

The product was designed as an MVP for app monetization. The core business idea is straightforward:

- Developers register apps and ad units.
- Advertisers create campaigns with CPC bidding and country targeting.
- The platform serves the best matching ad and records analytics.
- Admins control app approvals, campaign visibility, and platform operations.

This gives BidFlux Media a clear marketplace structure with the minimum necessary workflows to demonstrate a viable monetization platform.

## What Was Built

### 1. Authentication and Access Control

BidFlux Media includes a complete JWT-based authentication flow with email and password login.

Roles supported:

- `admin`
- `developer`
- `advertiser`

Capabilities delivered:

- login
- logout
- authenticated API access
- protected frontend routes
- role-based dashboard access
- production-safe restrictions for public signup

Relevant files:

- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\routes\authRoutes.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\middleware\auth.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\utils\tokens.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\frontend\lib\auth-context.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\frontend\app\(auth)\login\page.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\frontend\app\(auth)\signup\page.js

### 2. Developer Experience

Developers can use the platform to onboard apps and generate monetization assets.

Delivered flows:

- register a new app
- generate ad units
- view earnings summary
- monitor impressions, clicks, CTR, and revenue
- copy SDK key / ad unit identifiers
- use the SDK Lab to simulate ad requests

Relevant files:

- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\frontend\app\dashboard\apps\page.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\frontend\app\dashboard\sdk-lab\page.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\routes\developerRoutes.js

### 3. Advertiser Experience

Advertisers can create and manage banner campaigns.

Delivered flows:

- campaign creation
- banner upload
- budget entry
- CPC bid configuration
- country targeting
- click URL entry
- active/paused state handling
- campaign performance visibility

Media uploads now use Cloudinary in production, which avoids Render ephemeral disk limitations.

Relevant files:

- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\frontend\app\dashboard\campaigns\page.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\routes\advertiserRoutes.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\services\media.js

### 4. Admin Operations

Admins have operational control over the platform.

Delivered flows:

- view all developers
- view all advertisers
- review apps
- approve or reject apps
- view and manage campaigns
- review revenue summaries
- create developer and advertiser accounts in production
- inspect runtime monitoring data

Relevant files:

- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\frontend\app\dashboard\admin\page.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\routes\adminRoutes.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\middleware\monitoring.js

### 5. Ad Serving and Tracking

The backend includes a serving API that selects ads using business rules.

Serving logic implemented:

- active campaigns only
- country targeting match
- highest CPC preference
- response contains ad creative and click destination

Tracking implemented:

- impression logging
- click logging
- derived CTR and revenue values

Relevant files:

- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\routes\adRoutes.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\services\database.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\database\schema.sql

### 6. Analytics and Dashboards

The frontend includes dashboard cards, tables, and charts to summarize platform activity.

Included analytics:

- revenue over time
- impressions vs clicks
- top-performing apps
- campaign and app performance views

Relevant files:

- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\frontend\components\charts\revenue-chart.jsx
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\frontend\components\charts\performance-chart.jsx

### 7. SDK Simulation

A JavaScript SDK simulation was built to demonstrate how a mobile SDK could request ads from the backend.

SDK simulation covers:

- requesting an ad
- rendering a banner
- tracking an impression
- tracking a click

Relevant files:

- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\frontend\app\dashboard\sdk-lab\page.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\server.js

## Technology Stack

### Frontend

- Next.js
- React
- Tailwind CSS
- Chart.js
- react-chartjs-2
- lucide-react
- react-hot-toast

Frontend root:

- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\frontend

### Backend

- Node.js
- Express.js
- PostgreSQL client (`pg`)
- JWT auth
- Multer
- Cloudinary SDK

Backend root:

- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend

### Infrastructure

- PostgreSQL
- Docker / Docker Compose
- Render deployment
- Cloudinary media hosting

## Production Hardening Completed

After the MVP was deployed, several production-grade changes were made.

### Public demo behavior removed from production UI

Implemented:

- demo credential cards hidden in production
- seeded login shortcuts hidden in production
- production-safe messaging shown instead

Relevant files:

- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\frontend\app\page.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\frontend\app\(auth)\login\page.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\frontend\lib\api.js

### Public signup disabled in production

Implemented:

- backend blocks public signup when configured
- frontend signup page shows disabled state instead of a form
- admin can create production accounts directly

Relevant files:

- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\routes\authRoutes.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\routes\adminRoutes.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\frontend\app\(auth)\signup\page.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\frontend\app\dashboard\admin\page.js

### CORS restricted to the production frontend

Implemented:

- backend production mode allows only approved frontend origins
- local dev origins remain supported outside production
- allowed origins are visible in `/health/details`

Relevant files:

- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\server.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\utils\env.js

### Monitoring and operational visibility added

Implemented:

- request logging middleware
- recent request snapshot for admin review
- memory and uptime summary
- Cloudinary and signup-state visibility
- health detail endpoint for production verification

Relevant files:

- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\middleware\monitoring.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\routes\adminRoutes.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\server.js

### Cloudinary added for production media

Implemented:

- uploaded creatives are stored on Cloudinary in production
- local storage remains available as fallback in local development
- frontend image rendering works through Next.js optimization

Relevant files:

- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\services\media.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\routes\advertiserRoutes.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\render.yaml

## Deployment Summary

### Local deployment

Local development is supported with:

- Node.js
- PostgreSQL
- Docker Compose

Key files:

- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\docker-compose.yml
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\.env.example
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\frontend\.env.example
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\README.md

### Production deployment

Production is deployed on Render using a blueprint.

Deployed services:

- `advanta-frontend`
- `advanta-backend`
- `advanta-db`

Deployment configuration:

- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\render.yaml

Current production settings include:

- `AUTO_SEED=false`
- `DISABLE_PUBLIC_SIGNUP=true`
- `STRICT_PRODUCTION_MODE=true`
- `NEXT_PUBLIC_SHOW_DEMO_CREDENTIALS=false`
- `NEXT_PUBLIC_ALLOW_PUBLIC_SIGNUP=false`
- Cloudinary credentials configured in Render backend environment settings

## File Reference Index

### Core documentation

- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\README.md
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\docs\ADVANTA_FULL_DOCUMENTATION.md

### Deployment files

- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\docker-compose.yml
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\render.yaml
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\Dockerfile
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\frontend\Dockerfile

### Environment examples

- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\.env.example
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\frontend\.env.example

## Validation Status

Validated during development:

- backend syntax checks passed
- frontend production build passed
- Render deployment completed successfully
- `/health` and `/health/details` confirmed live backend status
- Cloudinary-backed image delivery confirmed in production
- public signup confirmed disabled in production
- CORS confirmed locked to production frontend origin

## Commit and Change Tracking

The repository for version history is:

- https://github.com/dsmohiit/BidFlux-Media

This environment does not currently expose `git`, so a full local commit log could not be generated inside this report. The source of truth for commit history is the GitHub commits page:

- https://github.com/dsmohiit/BidFlux-Media/commits/main

Observed recent production change themes include:

- startup stability fixes for Docker/backend DB timing
- Cloudinary migration for media uploads
- disabling production auto seed
- stricter production CORS
- admin-created accounts for production
- production-safe monitoring and signup restrictions

## Recommended Next Phase

Logical next improvements for BidFlux Media are:

- custom domain setup
- password reset flow
- email verification
- persistent structured logging
- billing and payout logic
- fraud protection and ad quality controls
- campaign approval workflow
- object storage or signed upload flows for larger media pipelines

## Conclusion

BidFlux Media is no longer just a local MVP. It is now a deployed, working AdTech platform prototype with clear role separation, production-safe restrictions, hosted media, monitored runtime behavior, and a structured path toward a more mature SaaS product.
