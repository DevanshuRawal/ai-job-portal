<#
.SYNOPSIS
  Setup and verification script for the AI-Powered Job Portal monorepo.
.DESCRIPTION
  Verifies prerequisites (Node.js, Python), creates missing env templates,
  installs dependencies across client/, server/, and ai-service/, and runs
  builds and test suites.
#>

$ErrorActionPreference = "Stop"

Write-Host "=== AI Job Portal: Setup & Verification ===" -ForegroundColor Cyan

# 1. Check prerequisites
Write-Host "`n[1/4] Checking Node.js and Python..." -ForegroundColor Yellow
node -v
npm -v
python --version

# 2. Create env templates if missing
Write-Host "`n[2/4] Checking environment files..." -ForegroundColor Yellow
if (-not (Test-Path "client/.env.local")) {
  @"
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
NEXT_PUBLIC_SITE_URL=http://localhost:3000
"@ | Out-File -FilePath "client/.env.local" -Encoding utf8
  Write-Host "Created client/.env.local"
} else {
  Write-Host "client/.env.local already exists"
}

if (-not (Test-Path "server/.env")) {
  @"
PORT=5000
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/ai_job_portal
JWT_SECRET=change_this_secret_in_production
AI_SERVICE_URL=http://localhost:8000
GEMINI_API_KEY=your_gemini_api_key_here
"@ | Out-File -FilePath "server/.env" -Encoding utf8
  Write-Host "Created server/.env"
} else {
  Write-Host "server/.env already exists"
}

# 3. Install dependencies
Write-Host "`n[3/4] Installing dependencies..." -ForegroundColor Yellow
Push-Location server
npm install
Pop-Location

Push-Location client
npm install
Pop-Location

if (Test-Path "ai-service/.venv/Scripts/python.exe") {
  Write-Host "ai-service/.venv detected"
} else {
  Write-Host "Creating ai-service/.venv and installing requirements..."
  Push-Location ai-service
  python -m venv .venv
  .\.venv\Scripts\python -m pip install -r requirements.txt
  Pop-Location
}

# 4. Run tests & builds
Write-Host "`n[4/4] Running tests and production builds..." -ForegroundColor Yellow
Push-Location ai-service
.\.venv\Scripts\python -m pytest -v
Pop-Location

Push-Location server
npm test
npm run build
Pop-Location

Push-Location client
npm run build
Pop-Location

Write-Host "`n=== Setup & Verification Complete! ===" -ForegroundColor Green
Write-Host "Start services in separate terminals:"
Write-Host "  1. cd ai-service; .\.venv\Scripts\python -m uvicorn app.main:app --host 0.0.0.0 --port 8000"
Write-Host "  2. cd server; npm start"
Write-Host "  3. cd client; npm start"
Write-Host "Then open http://localhost:3000"
