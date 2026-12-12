CREATE EXTENSION IF NOT EXISTS vector;

-- 1. Users & Role-Based Access
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(160) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role VARCHAR(20) NOT NULL CHECK (role IN ('SEEKER', 'RECRUITER', 'ADMIN')),
  is_active BOOLEAN DEFAULT TRUE,
  is_verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Job Seeker Profile & AI Resume Data
CREATE TABLE IF NOT EXISTS seeker_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  headline VARCHAR(200),
  bio TEXT,
  location VARCHAR(120),
  experience_years NUMERIC(4,1) DEFAULT 0,
  skills TEXT[] DEFAULT '{}',
  resume_url TEXT,
  parsed_resume JSONB,
  ats_score INT,
  ats_feedback JSONB,
  resume_embedding vector(1536),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Companies (Owned by Recruiter)
CREATE TABLE IF NOT EXISTS companies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recruiter_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(160) NOT NULL,
  website VARCHAR(255),
  industry VARCHAR(120),
  size_label VARCHAR(50),
  logo_url TEXT,
  description TEXT,
  moderation_status VARCHAR(20) DEFAULT 'PENDING'
    CHECK (moderation_status IN ('PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Jobs
CREATE TABLE IF NOT EXISTS jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  posted_by UUID NOT NULL REFERENCES users(id),
  title VARCHAR(180) NOT NULL,
  description TEXT NOT NULL,
  requirements TEXT,
  skills_required TEXT[] DEFAULT '{}',
  experience_min NUMERIC(4,1) DEFAULT 0,
  experience_max NUMERIC(4,1),
  salary_min INT,
  salary_max INT,
  currency VARCHAR(10) DEFAULT 'INR',
  location VARCHAR(120),
  job_type VARCHAR(40) DEFAULT 'FULL_TIME',
  moderation_status VARCHAR(20) DEFAULT 'APPROVED',
  jd_embedding vector(1536),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Applications
CREATE TABLE IF NOT EXISTS applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  seeker_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status VARCHAR(30) DEFAULT 'APPLIED',
  match_score INT,
  matched_skills TEXT[] DEFAULT '{}',
  missing_skills TEXT[] DEFAULT '{}',
  ai_summary TEXT,
  recruiter_notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(job_id, seeker_id)
);
