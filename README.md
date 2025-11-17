# Nexylo Lead Generation Platform

Full-stack lead generation platform with admin/client portals, landing pages, AI enrichment, and lead management.

## Tech Stack

### Backend
- **Runtime**: Node.js 20+ with TypeScript
- **Framework**: Express.js
- **Database**: Microsoft SQL Server (MSSQL)
- **Queue**: Redis + BullMQ
- **Auth**: JWT (access + refresh tokens)
- **Logging**: Pino

### Frontend
- **Framework**: React 18 + TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **Routing**: React Router
- **Data Fetching**: TanStack Query (React Query)
- **HTTP Client**: Axios

## Project Structure

```
/
├── src/                    # Backend source
│   ├── api/
│   │   ├── controllers/    # Request handlers
│   │   ├── routes/         # Express routes
│   │   └── services/       # Business logic
│   ├── config/             # Configuration
│   ├── lib/                # Utilities (db, queue, logger, providers)
│   ├── migrations/         # SQL migrations
│   ├── seed/               # Seed scripts
│   ├── workers/            # BullMQ workers
│   └── server.ts           # Express app entry
├── web-admin/              # Admin frontend (React + Vite)
│   └── src/
│       ├── components/     # Reusable UI components
│       ├── contexts/       # React contexts (Auth)
│       ├── hooks/          # Custom hooks (useLeads, useMetrics)
│       ├── pages/          # Page components
│       └── lib/            # Utilities (API client)
├── scripts/                # Utility scripts (migrations, seeding)
├── docker-compose.yml      # Docker services (API, MSSQL, Redis)
└── .env                    # Environment variables
```

## Setup

### Prerequisites
- Node.js 20+
- Docker & Docker Compose (for local MSSQL/Redis)
- Or: MSSQL Server installed locally

### 1. Install Dependencies

```bash
# Backend
npm install

# Frontend
cd web-admin
npm install
```

### 2. Configure Environment

Create `.env` in the root (see `.env.example` for template):

```bash
# Database
MSSQL_HOST=localhost
MSSQL_PORT=1433
MSSQL_USER=nexylo
MSSQL_PASSWORD=Nexylomedia@25
MSSQL_DB=Nexyloautomation

# Auth
ADMIN_EMAIL=owner@nexylomedia.com
ADMIN_PASSWORD=Test@123
JWT_SECRET=Nexylomedia@25

# Redis
REDIS_URL=redis://localhost:6379

# API
PORT=4000
APP_BASE_URL=http://localhost:4000
```

Create `web-admin/.env`:

```bash
VITE_API_URL=http://localhost:4000
```

### 3. Start Services

**Option A: Docker Compose**
```bash
docker-compose up -d
```

**Option B: Local Services**
- Start MSSQL Server
- Start Redis: `redis-server`

### 4. Run Migrations

```bash
npm run migrate
```

### 5. Seed Database

```bash
npm run seed
```

### 6. Start Backend

```bash
npm run dev
```

The API will be available at `http://localhost:4000`

### 7. Start Frontend

```bash
cd web-admin
npm run dev
```

The admin UI will be available at `http://localhost:5173`

### 8. Start Workers (Optional, for background jobs)

```bash
# In a separate terminal
npm run worker:enrich
npm run worker:score
```

Or use the worker startup script (to be added).

## Features Implemented

### ✅ Backend
- [x] Express API server with health check
- [x] MSSQL database connection & migrations
- [x] Redis + BullMQ queue setup
- [x] JWT authentication (access + refresh tokens)
- [x] RBAC middleware (admin, client, ops)
- [x] Lead submission endpoint with deduplication
- [x] Lead listing with filters & pagination
- [x] Lead detail endpoint with activity log
- [x] Lead assignment endpoint
- [x] Metrics overview endpoint
- [x] AI enrichment provider (OpenAI + mock)
- [x] SMS provider (Twilio + mock)
- [x] AI enrichment worker
- [x] Lead scoring worker
- [x] Scoring service with auto-assign logic

### ✅ Frontend
- [x] Admin login page
- [x] Auth context with localStorage persistence
- [x] Protected routes
- [x] Admin layout (Topbar + LeftNav)
- [x] Dashboard with KPIs and recent leads
- [x] Leads list page with filters & pagination
- [x] React Query integration
- [x] Axios API client with auth interceptors

## API Endpoints

### Public
- `POST /api/leads/submit` - Submit a new lead (from landing pages)

### Protected (Admin/Ops)
- `GET /api/leads` - List leads (with filters)
- `GET /api/leads/:id` - Get lead details
- `POST /api/leads/:id/assign` - Assign lead to client
- `GET /api/metrics/overview` - Get dashboard metrics

### Auth
- `POST /api/auth/login` - Login (returns JWT tokens)

## Next Steps

### Backend
- [ ] Landing pages CRUD endpoints
- [ ] Clients CRUD endpoints
- [ ] OTP verification endpoints
- [ ] WhatsApp webhook handler
- [ ] Voice call webhook handler
- [ ] Ads webhook handler
- [ ] Landing page publish worker
- [ ] OTP worker
- [ ] WhatsApp worker
- [ ] Virtual call worker
- [ ] Ads sync worker
- [ ] More provider adapters (WA, Voice, Ads)

### Frontend
- [ ] Lead detail page
- [ ] Landing pages list & editor
- [ ] Clients management page
- [ ] Settings page
- [ ] Market research page
- [ ] Ads campaigns page
- [ ] Client portal (separate app or routes)

### Infrastructure
- [ ] Worker startup script
- [ ] CI/CD pipeline (GitHub Actions)
- [ ] Docker production builds
- [ ] Health check endpoints
- [ ] Rate limiting
- [ ] Error tracking

## Development

### Running Migrations
```bash
npm run migrate
```

### Seeding Data
```bash
npm run seed
```

### Building
```bash
# Backend
npm run build

# Frontend
cd web-admin
npm run build
```

## Environment Variables

See `.env.example` for all available configuration options.

Key variables:
- `FEATURE_USE_REAL_AI` - Enable OpenAI (default: false)
- `FEATURE_USE_REAL_TWILIO` - Enable Twilio SMS (default: false)
- `AUTO_ASSIGN_ENABLED` - Auto-assign leads to clients (default: false)
- `ASSIGN_SCORE_THRESHOLD` - Minimum score for auto-assign (default: 75)

## License

ISC

