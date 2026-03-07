# BidFlux Media Architecture And Data Flow

## Purpose

This document explains how BidFlux Media is structured technically and how data moves through the system. It complements the main documentation and is intended for engineering review, architecture walkthroughs, and stakeholder presentations.

## System Overview

BidFlux Media is split into three major runtime layers:

- Next.js frontend
- Express backend API
- PostgreSQL database

It also integrates with external infrastructure:

- Render for hosting
- Cloudinary for production media storage

## Deployment Topology

```mermaid
flowchart LR
    User["Browser User"] --> Frontend["Next.js Frontend\nRender Web Service"]
    Frontend --> Backend["Express API\nRender Web Service"]
    Backend --> DB["PostgreSQL\nRender Database"]
    Backend --> Cloudinary["Cloudinary\nBanner Media Storage"]
```

## Role Model

```mermaid
flowchart TD
    Admin["Admin"] --> AdminOps["Platform operations\nApprovals\nUser creation\nMonitoring"]
    Developer["Developer"] --> DevOps["Register apps\nGenerate ad units\nTrack earnings"]
    Advertiser["Advertiser"] --> AdvOps["Create campaigns\nUpload banners\nSet bid and targeting"]
```

## Frontend Structure

Frontend root:

- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\frontend

Key responsibilities:

- route rendering
- auth token handling
- dashboard UI
- API requests
- chart rendering
- production UX restrictions

Primary frontend files:

- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\frontend\app\layout.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\frontend\app\page.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\frontend\app\(auth)\login\page.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\frontend\app\(auth)\signup\page.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\frontend\app\dashboard\admin\page.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\frontend\app\dashboard\apps\page.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\frontend\app\dashboard\campaigns\page.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\frontend\app\dashboard\sdk-lab\page.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\frontend\lib\api.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\frontend\lib\auth-context.js

## Backend Structure

Backend root:

- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend

Key responsibilities:

- request handling
- authentication
- role authorization
- business logic
- analytics aggregation
- media upload handling
- health and monitoring visibility
- ad serving and event tracking

Primary backend files:

- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\server.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\routes\authRoutes.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\routes\developerRoutes.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\routes\advertiserRoutes.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\routes\adminRoutes.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\routes\adRoutes.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\services\database.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\services\media.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\middleware\auth.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\middleware\monitoring.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\utils\env.js

## Data Model Overview

Database schema file:

- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\database\schema.sql

Main entities:

- Users
- Apps
- AdUnits
- Campaigns
- Ads
- Impressions
- Clicks
- Revenue

Conceptually, the data relationships look like this:

```mermaid
erDiagram
    USERS ||--o{ APPS : owns
    USERS ||--o{ CAMPAIGNS : creates
    APPS ||--o{ AD_UNITS : contains
    CAMPAIGNS ||--o{ ADS : includes
    AD_UNITS ||--o{ IMPRESSIONS : records
    AD_UNITS ||--o{ CLICKS : records
    APPS ||--o{ REVENUE : accumulates
    CAMPAIGNS ||--o{ IMPRESSIONS : generates
    CAMPAIGNS ||--o{ CLICKS : generates
```

## Request Flow: Authentication

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant B as Backend
    participant D as Database

    U->>F: Submit email and password
    F->>B: POST /api/auth/login
    B->>D: Validate user
    D-->>B: User record
    B-->>F: JWT + user payload
    F-->>U: Redirect to dashboard
```

## Request Flow: Developer App Registration

```mermaid
sequenceDiagram
    participant Dev as Developer
    participant FE as Frontend
    participant API as Backend
    participant DB as Database

    Dev->>FE: Submit new app form
    FE->>API: POST /api/developer/apps
    API->>DB: Insert app and ad unit data
    DB-->>API: Saved records
    API-->>FE: App created response
    FE-->>Dev: Updated dashboard
```

## Request Flow: Advertiser Campaign Creation

```mermaid
sequenceDiagram
    participant Adv as Advertiser
    participant FE as Frontend
    participant API as Backend
    participant CL as Cloudinary
    participant DB as Database

    Adv->>FE: Fill campaign form and choose image
    FE->>API: POST multipart campaign request
    API->>CL: Upload banner image
    CL-->>API: Hosted media URL
    API->>DB: Save campaign and creative data
    DB-->>API: Persisted campaign
    API-->>FE: Campaign created response
    FE-->>Adv: Campaign listed in dashboard
```

## Request Flow: Ad Serving

```mermaid
sequenceDiagram
    participant SDK as SDK / Client
    participant API as Backend
    participant DB as Database

    SDK->>API: GET /api/serve-ad?adUnitId=...&country=...
    API->>DB: Find eligible campaigns
    DB-->>API: Active campaigns with target match
    API->>API: Select highest CPC candidate
    API-->>SDK: Ad image + click URL + advertiser context
```

## Request Flow: Impression and Click Tracking

```mermaid
sequenceDiagram
    participant Client as SDK / Browser
    participant API as Backend
    participant DB as Database

    Client->>API: POST impression event
    API->>DB: Save impression
    DB-->>API: OK
    Client->>API: POST click event
    API->>DB: Save click and revenue impact
    DB-->>API: OK
```

## Request Flow: Admin Monitoring

```mermaid
sequenceDiagram
    participant Admin as Admin
    participant FE as Frontend
    participant API as Backend

    Admin->>FE: Open admin dashboard
    FE->>API: GET /api/admin/monitoring
    API->>API: Read in-memory request snapshot
    API-->>FE: Uptime, memory, feature flags, recent requests
    FE-->>Admin: Monitoring panel rendered
```

## Production Security and Runtime Controls

The production deployment includes controls that were added after the initial MVP was working.

### Control 1: Public signup disabled

- Backend checks `DISABLE_PUBLIC_SIGNUP`
- Frontend does not show public onboarding flow in production
- Admin creates accounts directly

Relevant files:

- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\routes\authRoutes.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\frontend\app\(auth)\signup\page.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\frontend\app\dashboard\admin\page.js

### Control 2: Strict CORS

- Backend allows only configured trusted origins in production
- Health details endpoint exposes the active allowed origin list

Relevant files:

- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\server.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\utils\env.js

### Control 3: Production-safe media storage

- Cloudinary handles uploaded banner assets in production
- avoids dependency on Render local filesystem persistence

Relevant files:

- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\services\media.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\routes\advertiserRoutes.js

### Control 4: Monitoring visibility

- request IDs
- recent request log buffer
- uptime and memory reporting
- health detail endpoint

Relevant files:

- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\middleware\monitoring.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\routes\adminRoutes.js
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\src\server.js

## Deployment Configuration Paths

- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\docker-compose.yml
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\render.yaml
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\backend\.env.example
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\frontend\.env.example

## Current Production State

Observed live conditions:

- backend health endpoint returns success
- backend detailed health reports `production`
- public signup is disabled
- Cloudinary is enabled
- allowed frontend origin is restricted to the Render frontend URL
- Cloudinary URLs are in use for banner images

## Recommended Next Technical Steps

From an engineering perspective, the next upgrades with the highest leverage are:

- custom domain and HTTPS branding layer
- password reset and email verification
- durable external logging and alerting
- campaign approval workflows for advertisers
- billing and payout subsystem
- anti-fraud protections and event validation

## Related Documentation

- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\docs\ADVANTA_FULL_DOCUMENTATION.md
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\docs\PROJECT_REPORT.md
- C:\Users\acmoh\OneDrive\Documents\GitHub\AdVanta\docs\ADVANTA_PDF_EXPORT.md
