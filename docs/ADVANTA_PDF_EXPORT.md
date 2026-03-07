# BidFlux Media PDF Export Version

## Document Purpose

This file is a print-friendly and PDF-friendly version of the BidFlux Media project documentation. It is written in a linear format so it can be exported cleanly to PDF from VS Code, a Markdown editor, GitHub, or a browser print dialog.

## Project Name

BidFlux Media

## Project Type

AdTech monetization MVP for app developers, advertisers, and administrators.

## Live Deployment

Frontend:
https://advanta-frontend.onrender.com/

Backend:
https://advanta-backend-a10z.onrender.com/

Health endpoint:
https://advanta-backend-a10z.onrender.com/health

Health details endpoint:
https://advanta-backend-a10z.onrender.com/health/details

GitHub repository:
https://github.com/dsmohiit/BidFlux-Media

## Product Overview

BidFlux Media was built as a complete working MVP for an app monetization platform. The platform supports three user types:

1. Admin
2. Developer
3. Advertiser

The platform allows developers to add apps and ad units, advertisers to create banner campaigns, and admins to manage approvals and platform activity. The system also includes a live ad serving API and analytics dashboarding.

## Core Features

### Authentication

- Email and password signup and login
- JWT authentication
- Role-based access control
- Protected dashboard routes
- Production-safe restriction of public signup

### Developer Dashboard

- Register apps
- Generate ad unit identifiers
- View earnings summary
- View impressions, clicks, CTR, and revenue
- Access SDK simulation tooling

### Advertiser Dashboard

- Create ad campaigns
- Upload banner creatives
- Define budget and CPC bid
- Set target country
- Manage active or paused campaign state
- Review campaign performance

### Admin Dashboard

- View developers and advertisers
- Approve or reject apps
- Manage campaigns
- Create production accounts
- Review platform metrics and monitoring signals

### Ad Delivery API

- Serves active ads only
- Applies country targeting
- Prefers higher CPC campaigns
- Returns ad image, click URL, and advertiser/campaign context

### Analytics

- Revenue charts
- Impressions versus clicks charts
- Top app performance data
- Summary cards and operational tables

### SDK Simulation

- Requests ads from the backend
- Renders a banner
- Tracks impressions
- Tracks clicks

## Technical Stack

### Frontend Stack

- Next.js
- React
- Tailwind CSS
- Chart.js
- react-chartjs-2
- lucide-react
- react-hot-toast

Primary frontend path:
C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\frontend

### Backend Stack

- Node.js
- Express.js
- PostgreSQL client (`pg`)
- JSON Web Tokens
- Multer
- Cloudinary SDK

Primary backend path:
C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend

### Database

- PostgreSQL
- relational schema with users, apps, ad units, campaigns, ads, impressions, clicks, and revenue

### Hosting and Infrastructure

- Docker Compose for local development
- Render for production deployment
- Cloudinary for production image hosting

## Key Source Files

### Root

- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\README.md
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\docker-compose.yml
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\render.yaml

### Backend

- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\server.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\routes\authRoutes.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\routes\developerRoutes.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\routes\advertiserRoutes.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\routes\adminRoutes.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\routes\adRoutes.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\services\database.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\services\media.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\middleware\monitoring.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\database\schema.sql

### Frontend

- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\frontend\app\page.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\frontend\app\(auth)\login\page.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\frontend\app\(auth)\signup\page.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\frontend\app\dashboard\apps\page.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\frontend\app\dashboard\campaigns\page.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\frontend\app\dashboard\admin\page.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\frontend\app\dashboard\sdk-lab\page.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\frontend\lib\api.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\frontend\lib\auth-context.js

## Database Model Summary

The system stores the following core entities:

- Users
- Apps
- AdUnits
- Campaigns
- Ads
- Impressions
- Clicks
- Revenue

Schema file:
C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\database\schema.sql

## Production Hardening Changes

The project evolved beyond the initial MVP and now includes production hardening.

### Change 1: Cloudinary media hosting

Reason:
Render local filesystem storage is not durable enough for production media.

Result:
Campaign banners are stored on Cloudinary in production.

Relevant files:

- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\services\media.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\routes\advertiserRoutes.js

### Change 2: Production auto seed disabled

Reason:
Production should not automatically create demo data.

Result:
`AUTO_SEED=false` in production.

Relevant file:

- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\render.yaml

### Change 3: Public signup disabled in production

Reason:
Open signup is not appropriate for a public production MVP.

Result:
The backend blocks signup and the frontend shows a disabled state.

Relevant files:

- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\routes\authRoutes.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\frontend\app\(auth)\signup\page.js

### Change 4: Admin-created accounts

Reason:
Production onboarding should be controlled.

Result:
Admins can create developer and advertiser accounts from the admin dashboard.

Relevant files:

- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\routes\adminRoutes.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\frontend\app\dashboard\admin\page.js

### Change 5: Strict production CORS

Reason:
The backend should only accept browser requests from trusted frontend origins.

Result:
Production CORS is restricted to the deployed frontend URL.

Relevant files:

- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\server.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\utils\env.js

### Change 6: Monitoring and operational health visibility

Reason:
Production needs lightweight observability.

Result:
The backend exposes runtime summaries and recent request snapshots.

Relevant files:

- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\middleware\monitoring.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\routes\adminRoutes.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\server.js

## Deployment Summary

### Local Environment

The project can be run locally with:

- Node.js
- PostgreSQL
- Docker Desktop

Main setup instructions live in:

- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\README.md

### Render Deployment

Render blueprint file:

- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\render.yaml

Services deployed:

- `advanta-frontend`
- `advanta-backend`
- `advanta-db`

Production status observed:

- backend healthy
- public signup disabled
- Cloudinary enabled
- CORS restricted to frontend origin

## Validation Summary

Confirmed during implementation and deployment:

- backend syntax checks passed
- frontend production build passed
- Render deployment succeeded
- `/health` endpoint returns healthy response
- `/health/details` shows production-safe flags
- Cloudinary image URLs are active in production

## Commit and Versioning Note

The codebase is stored in GitHub here:

https://github.com/dsmohiit/BidFlux-Media

This local shell does not expose the `git` executable, so this document does not include a generated local commit log. The correct commit history can be reviewed at:

https://github.com/dsmohiit/BidFlux-Media/commits/main

## Suggested PDF Export Process

Option 1:
Open this Markdown file in VS Code and use a Markdown PDF extension.

Option 2:
Open the file preview in a browser-capable Markdown editor and print to PDF.

Option 3:
Upload the Markdown to a documentation tool that supports export.

## Closing Summary

BidFlux Media is a working, deployed AdTech SaaS MVP with:

- multi-role authentication
- developer monetization tooling
- advertiser campaign management
- admin controls
- ad serving and analytics
- Cloudinary media storage
- Render production deployment
- production safety improvements

This document is intended to be easy to export, print, or share externally.
