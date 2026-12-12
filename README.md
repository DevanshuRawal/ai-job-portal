# TalentPulse AI — Smart Job Portal

Full-stack **AI-Powered Job Portal** monorepo featuring **Job Seeker**, **Recruiter**, and **Admin** portals with Naukri-style discovery, AI resume ATS analysis, proctored coding assessments, and real-time job matching.

## Architecture

- **`client/`** — Next.js 15 (App Router) + TypeScript + Tailwind CSS + Zustand (Port `3000`)
- **`server/`** — Node.js + Express + TypeScript + Prisma ORM (`/api/v1`, Port `5000`)
- **`ai-service/`** — Python + FastAPI + Pydantic + PyPDF (Port `8000`)
- **`docker-compose.yml`** — PostgreSQL + pgvector, Redis, `server`, and `ai-service`

## Key Features

### Job Seeker Experience
- **Authentication & Onboarding**:
  - Naukri-style 2-column **Login** (`/login`) with **Email + Password** (`Show / Hide` toggle) and **Direct Email ID** instant sign-in.
  - 2-column **Register** (`/register`) with work status (`Experienced` / `Fresher`) + automatic **Right-Side Onboarding Assistant Drawer** after first-time registration.
- **Jobs & Discovery (`/jobs`, `/jobs/[id]`)**:
  - 3-column **Jobs** mega dropdown (`Popular categories`, `Jobs in demand`, `Jobs by location`) and 3-field search bar.
  - 1,200+ seeded Pan-India Tech & Non-Tech vacancies across 23+ cities, Fresher-friendly roles, and Remote/Hybrid/Onsite filters.
- **Companies Directory (`/companies`)**:
  - **Top Companies Hiring Now** sector buckets (`MNCs`, `Unicorns`, `Product`, `Fintech`, `Healthcare`, `Edtech`, etc.), **Featured Companies**, **500+ Sponsored Companies**, and **Interview Questions by Company & Role**.
- **AI Career Services (`/services`, `/profile`, `/resume`, `/subscriptions`)**:
  - 3-column **Services** mega dropdown (`AI career tools`, `Premium services`, `Free resources`, `Promotional Offer`).
  - PDF Resume upload & ATS Score analyzer (`/api/parse-resume`) with auto-apply persistence.
  - Role-based **TalentPulse Pro** subscriptions (`/subscriptions`).
- **Campus & Proctored Coding Exam (`/campus`, `/campus/exam`)**:
  - AI Aptitude & Technical Quizzes + 45-minute timed multi-language coding exam (`Easy`, `Medium`, `Hard`) with tab-switch & copy-paste proctoring and AI evaluation.
- **Navigation & Personalization**:
  - **Light** & **Red/Black Dark** theme switcher.
  - Interactive **Notification Bell** (`🔔`) with unread count & **Mark all read**.
  - Top-right **3-line + Profile Photo Pill** opening the **Profile & Performance Drawer** (`Search Appearances`, `Recruiter Actions`, `Career guidance`, `Logout`).

### Recruiter & Admin Portals
- **Recruiter (`/recruiter/dashboard`, `/recruiter/jobs/new`, `/recruiter/talent-search`)**: AI Job Description Generator, applicant ranking, and candidate dossier drawer.
- **Admin (`/admin/dashboard`, `/admin/qa-reports`)**: Platform moderation and AI evaluation/QA reports.

## Quick Start (Local Development)

Copy `.env.example` to set up local environment files (`server/.env` and `client/.env.local`) with your `GEMINI_API_KEY` and `DATABASE_URL`.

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

Open **http://localhost:3000** in your browser.

## Deployment (Vercel + Backend)

1. **Frontend (`client/`) on Vercel**:
   - Import `DevanshuRawal/ai-job-portal` in Vercel and set **Root Directory** to `client`.
   - Add environment variables: `GEMINI_API_KEY` and `NEXT_PUBLIC_API_URL` (pointing to your live backend `/api/v1` URL).
2. **Backend (`server/`) & AI Service (`ai-service/`)**:
   - Deploy `server/` and `ai-service/` on **Render**, **Railway**, or **Fly.io** (use PostgreSQL `DATABASE_URL` in production).

## Tests & Verification

- **Server Tests**: `cd server && npm test`
- **Server Build**: `cd server && npm run build`
- **Client Build**: `cd client && npm run build`
- **AI Service Tests**: `cd ai-service && .venv/Scripts/python -m pytest -v`
