# AI-Powered Job Portal

Modular monorepo architecture for an **AI-Powered Job Portal** with **Job Seeker**, **Recruiter**, and **Admin** portals.

## Architecture
- `client/` — **Next.js 15 (App Router) + TypeScript + Tailwind CSS + Zustand** (Port `3000`)
- `server/` — **Node.js + Express + TypeScript + Prisma ORM** (`/api/v1`, Port `5000`)
- `ai-service/` — **Python + FastAPI + Pydantic + PyPDF** (Port `8000`)
- `docker-compose.yml` — **PostgreSQL + pgvector**, **Redis**, `server`, and `ai-service`

## Quick Start (Local Dev)
1. **AI Microservice (`ai-service/`):**
   ```bash
   cd ai-service
   .venv/Scripts/python -m uvicorn app.main:app --host 0.0.0.0 --port 8000
   ```
2. **Core Backend API (`server/`):**
   ```bash
   cd server
   npx prisma db push && npm run seed
   npm run build && npm start
   ```
3. **Frontend Client (`client/`):**
   ```bash
   cd client
   npm run build && npm start
   ```

Open **http://localhost:3000**

## Demo Accounts (Password: `password123`)
- **Job Seeker:** `candidate@jobportal.dev`
- **Recruiter:** `recruiter@jobportal.dev`
- **Admin:** `admin@jobportal.dev`

## Tests
- AI Microservice: `cd ai-service && .venv/Scripts/python -m pytest -v`
- Server TypeScript Build: `cd server && npm run build`
- Client Next.js Build: `cd client && npm run build`
