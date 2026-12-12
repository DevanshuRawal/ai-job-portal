import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("password123", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@jobportal.dev" },
    update: {},
    create: {
      fullName: "Platform Admin",
      email: "admin@jobportal.dev",
      passwordHash,
      role: "ADMIN",
      isVerified: true,
    },
  });

  const recruiter = await prisma.user.upsert({
    where: { email: "recruiter@jobportal.dev" },
    update: { isActive: true },
    create: {
      fullName: "Priya Verma",
      email: "recruiter@jobportal.dev",
      passwordHash,
      role: "RECRUITER",
      isVerified: true,
    },
  });

  const seeker = await prisma.user.upsert({
    where: { email: "candidate@jobportal.dev" },
    update: { isActive: true },
    create: {
      fullName: "Aarav Mehta",
      email: "candidate@jobportal.dev",
      passwordHash,
      role: "SEEKER",
      isVerified: true,
    },
  });

  await prisma.seekerProfile.upsert({
    where: { userId: seeker.id },
    update: {},
    create: {
      userId: seeker.id,
      headline: "Full Stack & Backend Engineer",
      bio: "2.5 years building Node.js, TypeScript, React, and PostgreSQL applications.",
      location: "Bengaluru",
      degreeTitle: "B.Tech Computer Science",
      college: "NIT Jaipur",
      gender: "Male",
      dob: "2002-05-14",
      phone: "+91-9876543210",
      phoneVerified: true,
      emailVerified: true,
      experienceYears: 2.5,
      preferredJobType: "Jobs, Internships",
      availability: "15 Days or less",
      preferredLocations: JSON.stringify(["Bengaluru", "Remote", "Pune"]),
      skills: JSON.stringify(["Node.js", "TypeScript", "React", "PostgreSQL", "Docker", "Git"]),
      education: JSON.stringify([
        { level: "Graduation", title: "B.Tech Computer Science", instituteOrBoard: "NIT Jaipur", year: "2024", score: "8.7 CGPA" },
        { level: "Class XII", title: "CBSE Science", instituteOrBoard: "CBSE", year: "2020", score: "93.4%" },
        { level: "Class X", title: "CBSE", instituteOrBoard: "CBSE", year: "2018", score: "95.0%" },
      ]),
      languages: JSON.stringify([
        { name: "English", proficiency: "Can speak, read and write" },
        { name: "Hindi", proficiency: "Can speak, read and write" },
      ]),
      internships: JSON.stringify([
        { role: "Backend Intern", organization: "CloudNova", duration: "3 Months", description: "Built REST APIs with Express & Prisma." },
      ]),
      resumeUrl: "https://example.com/aarav-resume.pdf",
      atsScore: 84,
      atsFeedback: JSON.stringify({
        strengths: ["Strong technical coverage", "Quantified impact"],
        formatting_tips: ["Keep summary concise"],
        missing_keywords: ["CI/CD"],
      }),
    },
  });

  let finStack = await prisma.company.findFirst({ where: { name: "FinStack Labs" } });
  if (!finStack) {
    finStack = await prisma.company.create({
      data: {
        recruiterId: recruiter.id,
        name: "FinStack Labs",
        industry: "FinTech",
        sizeLabel: "50-200",
        website: "https://finstack.example.com",
        description: "Building next-gen payment APIs and AI hiring infrastructure.",
        moderationStatus: "APPROVED",
      },
    });
  }

  let cloudNova = await prisma.company.findFirst({ where: { name: "CloudNova" } });
  if (!cloudNova) {
    cloudNova = await prisma.company.create({
      data: {
        recruiterId: recruiter.id,
        name: "CloudNova",
        industry: "Cloud & SaaS",
        sizeLabel: "200-500",
        website: "https://cloudnova.example.com",
        description: "Enterprise cloud automation and developer tools.",
        moderationStatus: "APPROVED",
      },
    });
  }

  let growthPulse = await prisma.company.findFirst({ where: { name: "GrowthPulse Media" } });
  if (!growthPulse) {
    growthPulse = await prisma.company.create({
      data: {
        recruiterId: recruiter.id,
        name: "GrowthPulse Media",
        industry: "Marketing & Operations",
        sizeLabel: "50-150",
        website: "https://growthpulse.example.com",
        description: "Performance marketing, B2B growth, and operations consulting.",
        moderationStatus: "APPROVED",
      },
    });
  }

  const vacancies = [
    // --- TECH VACANCIES ---
    {
      companyId: finStack.id,
      title: "Senior Full Stack Engineer (Next.js + Node.js)",
      description: "Build scalable web portals with Next.js, TypeScript, Node.js, and PostgreSQL.",
      requirements: "2+ years with TypeScript, React/Next.js, Node.js, PostgreSQL, Docker.",
      skillsRequired: ["Next.js", "TypeScript", "Node.js", "PostgreSQL", "Docker"],
      experienceMin: 2,
      experienceMax: 5,
      salaryMin: 1400000,
      salaryMax: 2200000,
      location: "Bengaluru (Hybrid)",
      jobType: "FULL_TIME",
    },
    {
      companyId: finStack.id,
      title: "AI / ML Python Engineer (FastAPI + NLP)",
      description: "Design resume parsers, pgvector semantic search, and LLM copilot microservices.",
      requirements: "Python, FastAPI, NLP, LLM, PostgreSQL, Docker.",
      skillsRequired: ["Python", "FastAPI", "NLP", "LLM", "PostgreSQL", "Docker"],
      experienceMin: 1.5,
      experienceMax: 4,
      salaryMin: 1600000,
      salaryMax: 2600000,
      location: "Remote",
      jobType: "FULL_TIME",
    },
    {
      companyId: cloudNova.id,
      title: "Java Spring Boot Backend Engineer",
      description: "Develop high-throughput financial microservices with Java 21, Spring Boot, and MySQL.",
      requirements: "Java, Spring Boot, Microservices, MySQL, REST API, Git.",
      skillsRequired: ["Java", "Spring Boot", "MySQL", "REST API", "Git"],
      experienceMin: 1,
      experienceMax: 4,
      salaryMin: 1000000,
      salaryMax: 1800000,
      location: "Pune",
      jobType: "FULL_TIME",
    },
    {
      companyId: cloudNova.id,
      title: "DevOps & Cloud Engineer (AWS + Kubernetes)",
      description: "Automate CI/CD pipelines, Kubernetes clusters, and observability dashboards.",
      requirements: "AWS, Docker, Kubernetes, CI/CD, Linux, Terraform.",
      skillsRequired: ["AWS", "Docker", "Kubernetes", "CI/CD", "Linux"],
      experienceMin: 2,
      experienceMax: 5,
      salaryMin: 1500000,
      salaryMax: 2400000,
      location: "Hyderabad",
      jobType: "FULL_TIME",
    },
    {
      companyId: finStack.id,
      title: "Frontend React & TypeScript Developer",
      description: "Craft accessible, responsive SaaS interfaces using React, Next.js, and Tailwind CSS.",
      requirements: "React, TypeScript, Tailwind CSS, REST API, Git.",
      skillsRequired: ["React", "TypeScript", "Tailwind CSS", "REST API", "Git"],
      experienceMin: 1,
      experienceMax: 3,
      salaryMin: 900000,
      salaryMax: 1500000,
      location: "Remote",
      jobType: "FULL_TIME",
    },
    {
      companyId: cloudNova.id,
      title: "Data Engineer (Python + SQL + ETL)",
      description: "Build reliable data pipelines, analytics warehouses, and real-time reporting.",
      requirements: "Python, SQL, PostgreSQL, ETL, Docker.",
      skillsRequired: ["Python", "SQL", "PostgreSQL", "Docker"],
      experienceMin: 1,
      experienceMax: 4,
      salaryMin: 1200000,
      salaryMax: 1900000,
      location: "Bengaluru",
      jobType: "FULL_TIME",
    },
    {
      companyId: cloudNova.id,
      title: "QA Automation & SDET Engineer",
      description: "Write end-to-end Playwright/Vitest/Pytest suites and CI quality gates.",
      requirements: "TypeScript, Python, Automated Testing, CI/CD, Git.",
      skillsRequired: ["TypeScript", "Python", "CI/CD", "Git"],
      experienceMin: 1,
      experienceMax: 3,
      salaryMin: 800000,
      salaryMax: 1400000,
      location: "Noida (Hybrid)",
      jobType: "FULL_TIME",
    },
    // --- NON-TECH VACANCIES ---
    {
      companyId: growthPulse.id,
      title: "HR & Talent Acquisition Specialist",
      description: "Lead end-to-end recruitment, candidate screening, interview coordination, and onboarding.",
      requirements: "Recruitment, Talent Sourcing, Communication, Stakeholder Management, ATS Tools.",
      skillsRequired: ["Recruitment", "Talent Sourcing", "Communication", "Onboarding"],
      experienceMin: 1,
      experienceMax: 4,
      salaryMin: 600000,
      salaryMax: 1000000,
      location: "Delhi NCR",
      jobType: "FULL_TIME",
    },
    {
      companyId: growthPulse.id,
      title: "Digital Marketing & SEO Manager",
      description: "Plan and execute SEO, Google Ads, social media campaigns, and funnel analytics.",
      requirements: "SEO, Performance Marketing, Content Strategy, Google Analytics, Copywriting.",
      skillsRequired: ["SEO", "Digital Marketing", "Google Analytics", "Content Strategy"],
      experienceMin: 1.5,
      experienceMax: 4,
      salaryMin: 700000,
      salaryMax: 1200000,
      location: "Mumbai (Hybrid)",
      jobType: "FULL_TIME",
    },
    {
      companyId: finStack.id,
      title: "Business Analyst & Operations Lead",
      description: "Analyze business KPIs, streamline operations, and partner with leadership on execution.",
      requirements: "Business Analysis, Excel, Stakeholder Communication, Operations, Reporting.",
      skillsRequired: ["Business Analysis", "Excel", "Operations", "Communication"],
      experienceMin: 1,
      experienceMax: 3,
      salaryMin: 800000,
      salaryMax: 1300000,
      location: "Bengaluru",
      jobType: "FULL_TIME",
    },
    {
      companyId: growthPulse.id,
      title: "B2B Sales & Account Executive",
      description: "Drive enterprise client acquisition, product demos, and quarterly revenue targets.",
      requirements: "B2B Sales, CRM, Negotiation, Lead Generation, Client Relations.",
      skillsRequired: ["B2B Sales", "CRM", "Negotiation", "Lead Generation"],
      experienceMin: 1,
      experienceMax: 5,
      salaryMin: 750000,
      salaryMax: 1500000,
      location: "Gurugram",
      jobType: "FULL_TIME",
    },
    {
      companyId: cloudNova.id,
      title: "Product Manager (SaaS & AI Workflows)",
      description: "Own product roadmap, user research, PRDs, and cross-functional launch execution.",
      requirements: "Product Strategy, User Research, Roadmap Planning, Agile, Analytics.",
      skillsRequired: ["Product Strategy", "User Research", "Agile", "Analytics"],
      experienceMin: 2,
      experienceMax: 5,
      salaryMin: 1600000,
      salaryMax: 2500000,
      location: "Bengaluru (Hybrid)",
      jobType: "FULL_TIME",
    },
    {
      companyId: growthPulse.id,
      title: "UI/UX & Brand Designer",
      description: "Design intuitive web workflows, wireframes, design systems, and marketing visuals.",
      requirements: "Figma, UI/UX Design, Wireframing, Design Systems, Prototyping.",
      skillsRequired: ["Figma", "UI/UX Design", "Wireframing", "Prototyping"],
      experienceMin: 1,
      experienceMax: 3,
      salaryMin: 700000,
      salaryMax: 1200000,
      location: "Remote",
      jobType: "FULL_TIME",
    },
    {
      companyId: growthPulse.id,
      title: "Customer Success & Support Associate (Internship)",
      description: "Assist customers with onboarding, resolve queries, and gather product feedback.",
      requirements: "Communication, Customer Support, Problem Solving, CRM.",
      skillsRequired: ["Communication", "Customer Support", "CRM"],
      experienceMin: 0,
      experienceMax: 1,
      salaryMin: 240000,
      salaryMax: 420000,
      location: "Remote",
      jobType: "INTERNSHIP",
    },
    // --- EXPANDED TECH & NON-TECH VACANCIES (5-25 PER CATEGORY) ---
    {
      companyId: finStack.id,
      title: "Junior Full Stack Developer (React + Node.js)",
      description: "Develop fintech web modules with React, TypeScript, and Node.js APIs.",
      requirements: "React, Node.js, TypeScript, SQL.",
      skillsRequired: ["React", "Node.js", "TypeScript", "SQL"],
      experienceMin: 0,
      experienceMax: 2,
      salaryMin: 600000,
      salaryMax: 1000000,
      location: "Bengaluru",
      workMode: "Remote",
      jobType: "FULL_TIME",
    },
    {
      companyId: cloudNova.id,
      title: "Full Stack React & Java Developer",
      description: "Build cloud SaaS dashboards in React paired with Java microservices.",
      requirements: "React, Java, Spring Boot, REST API.",
      skillsRequired: ["React", "Java", "Spring Boot"],
      experienceMin: 1,
      experienceMax: 3,
      salaryMin: 900000,
      salaryMax: 1500000,
      location: "Pune",
      workMode: "Hybrid",
      jobType: "FULL_TIME",
    },
    {
      companyId: finStack.id,
      title: "Full Stack Internship (React + TypeScript)",
      description: "Hands-on Full Stack internship building React UI and Express endpoints.",
      requirements: "React, TypeScript, Git.",
      skillsRequired: ["React", "TypeScript", "Git"],
      experienceMin: 0,
      experienceMax: 1,
      salaryMin: 240000,
      salaryMax: 360000,
      location: "Remote",
      workMode: "Remote",
      jobType: "INTERNSHIP",
    },
    {
      companyId: cloudNova.id,
      title: "Senior Full Stack Architect (React + Cloud)",
      description: "Lead Full Stack architecture for multi-tenant React and Cloud services.",
      requirements: "Full Stack, React, Cloud, AWS.",
      skillsRequired: ["Full Stack", "React", "Cloud", "AWS"],
      experienceMin: 4,
      experienceMax: 8,
      salaryMin: 2200000,
      salaryMax: 3200000,
      location: "Bengaluru",
      workMode: "Hybrid",
      jobType: "FULL_TIME",
    },
    {
      companyId: finStack.id,
      title: "Java Backend Developer (Fintech Core)",
      description: "Build high-throughput Java Spring Boot services for payment rails.",
      requirements: "Java, Spring Boot, PostgreSQL, Kafka.",
      skillsRequired: ["Java", "Spring Boot", "PostgreSQL"],
      experienceMin: 1,
      experienceMax: 4,
      salaryMin: 1000000,
      salaryMax: 1700000,
      location: "Mumbai",
      workMode: "Hybrid",
      jobType: "FULL_TIME",
    },
    {
      companyId: cloudNova.id,
      title: "Senior Java Cloud Developer",
      description: "Design distributed Java applications on AWS and Kubernetes Cloud.",
      requirements: "Java, Cloud, AWS, Docker.",
      skillsRequired: ["Java", "Cloud", "AWS", "Docker"],
      experienceMin: 3,
      experienceMax: 6,
      salaryMin: 1800000,
      salaryMax: 2600000,
      location: "Hyderabad",
      workMode: "Onsite",
      jobType: "FULL_TIME",
    },
    {
      companyId: finStack.id,
      title: "Java Microservices Internship",
      description: "Learn Java Spring Boot APIs and automated testing in a fintech team.",
      requirements: "Java, SQL, Git.",
      skillsRequired: ["Java", "SQL", "Git"],
      experienceMin: 0,
      experienceMax: 1,
      salaryMin: 240000,
      salaryMax: 360000,
      location: "Remote",
      workMode: "Remote",
      jobType: "INTERNSHIP",
    },
    {
      companyId: cloudNova.id,
      title: "Senior DevOps & Cloud Platform Lead",
      description: "Manage Kubernetes, Terraform, CI/CD, and multi-region Cloud infra.",
      requirements: "DevOps, Cloud, Kubernetes, Terraform, AWS.",
      skillsRequired: ["DevOps", "Cloud", "Kubernetes", "Terraform"],
      experienceMin: 3,
      experienceMax: 7,
      salaryMin: 1800000,
      salaryMax: 2800000,
      location: "Bengaluru",
      workMode: "Remote",
      jobType: "FULL_TIME",
    },
    {
      companyId: finStack.id,
      title: "DevOps Automation Specialist",
      description: "Automate CI/CD pipelines, Docker builds, and Cloud monitoring.",
      requirements: "DevOps, Docker, CI/CD, AWS.",
      skillsRequired: ["DevOps", "Docker", "CI/CD", "AWS"],
      experienceMin: 1,
      experienceMax: 3,
      salaryMin: 1000000,
      salaryMax: 1600000,
      location: "Pune",
      workMode: "Hybrid",
      jobType: "FULL_TIME",
    },
    {
      companyId: cloudNova.id,
      title: "Junior DevOps & Cloud Associate",
      description: "Support DevOps deployments, Linux servers, and Cloud observability.",
      requirements: "DevOps, Cloud, Linux, Docker.",
      skillsRequired: ["DevOps", "Cloud", "Linux", "Docker"],
      experienceMin: 0,
      experienceMax: 2,
      salaryMin: 600000,
      salaryMax: 950000,
      location: "Delhi NCR",
      workMode: "Onsite",
      jobType: "FULL_TIME",
    },
    {
      companyId: finStack.id,
      title: "DevOps & Site Reliability Specialist",
      description: "Improve uptime, incident automation, and Cloud security posture.",
      requirements: "DevOps, Cloud, Kubernetes, Prometheus.",
      skillsRequired: ["DevOps", "Cloud", "Kubernetes"],
      experienceMin: 2,
      experienceMax: 5,
      salaryMin: 1300000,
      salaryMax: 2000000,
      location: "Remote",
      workMode: "Remote",
      jobType: "FULL_TIME",
    },
    {
      companyId: cloudNova.id,
      title: "QA Automation Lead (Playwright + Java)",
      description: "Build automated QA suites with Playwright, Selenium, and Java.",
      requirements: "QA, Playwright, Java, CI/CD.",
      skillsRequired: ["QA", "Playwright", "Java"],
      experienceMin: 2,
      experienceMax: 5,
      salaryMin: 1100000,
      salaryMax: 1700000,
      location: "Bengaluru",
      workMode: "Hybrid",
      jobType: "FULL_TIME",
    },
    {
      companyId: finStack.id,
      title: "Senior QA & API Test Specialist",
      description: "Own regression QA, API contract testing, and release sign-off.",
      requirements: "QA, Postman, Playwright, SQL.",
      skillsRequired: ["QA", "Playwright", "SQL"],
      experienceMin: 3,
      experienceMax: 6,
      salaryMin: 1200000,
      salaryMax: 1800000,
      location: "Mumbai",
      workMode: "Hybrid",
      jobType: "FULL_TIME",
    },
    {
      companyId: cloudNova.id,
      title: "Junior QA Test Analyst",
      description: "Execute manual and automated QA test cases for web applications.",
      requirements: "QA, Selenium, Bug Tracking.",
      skillsRequired: ["QA", "Selenium", "Testing"],
      experienceMin: 0,
      experienceMax: 2,
      salaryMin: 450000,
      salaryMax: 750000,
      location: "Pune",
      workMode: "Onsite",
      jobType: "FULL_TIME",
    },
    {
      companyId: finStack.id,
      title: "QA Testing Internship",
      description: "Assist QA team with end-to-end UI and API test automation.",
      requirements: "QA, JavaScript, Testing.",
      skillsRequired: ["QA", "Testing", "JavaScript"],
      experienceMin: 0,
      experienceMax: 1,
      salaryMin: 200000,
      salaryMax: 320000,
      location: "Remote",
      workMode: "Remote",
      jobType: "INTERNSHIP",
    },
    {
      companyId: finStack.id,
      title: "Data Scientist (AI & Predictive Analytics)",
      description: "Train Data Science models and AI scoring pipelines for hiring.",
      requirements: "Data Science, Python, AI, SQL.",
      skillsRequired: ["Data", "Python", "AI", "SQL"],
      experienceMin: 1,
      experienceMax: 4,
      salaryMin: 1200000,
      salaryMax: 2000000,
      location: "Bengaluru",
      workMode: "Hybrid",
      jobType: "FULL_TIME",
    },
    {
      companyId: cloudNova.id,
      title: "Data & Business Analyst",
      description: "Build Data dashboards, SQL reports, and business KPIs.",
      requirements: "Data, Analyst, SQL, Power BI.",
      skillsRequired: ["Data", "Analyst", "SQL", "Power BI"],
      experienceMin: 0,
      experienceMax: 2,
      salaryMin: 600000,
      salaryMax: 1000000,
      location: "Hyderabad",
      workMode: "Hybrid",
      jobType: "FULL_TIME",
    },
    {
      companyId: finStack.id,
      title: "Senior Data & AI Research Associate",
      description: "Research Data embeddings, RAG retrieval, and AI evaluation metrics.",
      requirements: "Data, AI, Python, NLP.",
      skillsRequired: ["Data", "AI", "Python", "NLP"],
      experienceMin: 2,
      experienceMax: 5,
      salaryMin: 1500000,
      salaryMax: 2400000,
      location: "Remote",
      workMode: "Remote",
      jobType: "FULL_TIME",
    },
    {
      companyId: cloudNova.id,
      title: "Data Analytics Internship",
      description: "Analyze product Data, build SQL queries, and support Analyst reports.",
      requirements: "Data, Analyst, SQL, Excel.",
      skillsRequired: ["Data", "Analyst", "SQL"],
      experienceMin: 0,
      experienceMax: 1,
      salaryMin: 220000,
      salaryMax: 350000,
      location: "Remote",
      workMode: "Remote",
      jobType: "INTERNSHIP",
    },
    {
      companyId: growthPulse.id,
      title: "Financial & Business Analyst",
      description: "Evaluate banking metrics, revenue forecasts, and Analyst models.",
      requirements: "Analyst, Excel, SQL, Finance.",
      skillsRequired: ["Analyst", "SQL", "Finance"],
      experienceMin: 1,
      experienceMax: 3,
      salaryMin: 750000,
      salaryMax: 1200000,
      location: "Mumbai",
      workMode: "Onsite",
      jobType: "FULL_TIME",
    },
    {
      companyId: cloudNova.id,
      title: "Senior UI / UX Product Designer",
      description: "Design clean SaaS workflows, Figma systems, and AI Product UX.",
      requirements: "Designer, Figma, UI/UX, Product.",
      skillsRequired: ["Designer", "Figma", "Product"],
      experienceMin: 2,
      experienceMax: 5,
      salaryMin: 1200000,
      salaryMax: 1900000,
      location: "Bengaluru",
      workMode: "Remote",
      jobType: "FULL_TIME",
    },
    {
      companyId: growthPulse.id,
      title: "UI / UX & Brand Designer",
      description: "Craft responsive web interfaces, Figma prototypes, and brand assets.",
      requirements: "Designer, Figma, Prototyping.",
      skillsRequired: ["Designer", "Figma", "UI/UX"],
      experienceMin: 1,
      experienceMax: 3,
      salaryMin: 700000,
      salaryMax: 1100000,
      location: "Delhi NCR",
      workMode: "Hybrid",
      jobType: "FULL_TIME",
    },
    {
      companyId: finStack.id,
      title: "Junior Product Designer (React + Figma)",
      description: "Collaborate with React teams to ship accessible Designer components.",
      requirements: "Designer, Figma, React.",
      skillsRequired: ["Designer", "Figma", "React"],
      experienceMin: 0,
      experienceMax: 2,
      salaryMin: 550000,
      salaryMax: 900000,
      location: "Pune",
      workMode: "Hybrid",
      jobType: "FULL_TIME",
    },
    {
      companyId: growthPulse.id,
      title: "UI / UX Design Internship",
      description: "Support senior Designer leads with wireframes and Figma libraries.",
      requirements: "Designer, Figma.",
      skillsRequired: ["Designer", "Figma"],
      experienceMin: 0,
      experienceMax: 1,
      salaryMin: 200000,
      salaryMax: 300000,
      location: "Remote",
      workMode: "Remote",
      jobType: "INTERNSHIP",
    },
    {
      companyId: finStack.id,
      title: "Associate Product Manager (AI Platform)",
      description: "Define Product roadmaps, user stories, and AI feature launches.",
      requirements: "Product, Analytics, Agile.",
      skillsRequired: ["Product", "Analytics", "Agile"],
      experienceMin: 1,
      experienceMax: 3,
      salaryMin: 1100000,
      salaryMax: 1700000,
      location: "Bengaluru",
      workMode: "Hybrid",
      jobType: "FULL_TIME",
    },
    {
      companyId: cloudNova.id,
      title: "Senior Product Manager (SaaS Growth)",
      description: "Own B2B Product strategy, pricing experiments, and enterprise adoption.",
      requirements: "Product, SaaS, B2B, Analytics.",
      skillsRequired: ["Product", "SaaS", "Analytics"],
      experienceMin: 4,
      experienceMax: 8,
      salaryMin: 2200000,
      salaryMax: 3400000,
      location: "Mumbai",
      workMode: "Hybrid",
      jobType: "FULL_TIME",
    },
    {
      companyId: growthPulse.id,
      title: "HR Talent Acquisition Specialist",
      description: "Manage end-to-end HR recruiting, campus drives, and candidate experience.",
      requirements: "HR, Recruiting, Sourcing.",
      skillsRequired: ["HR", "Recruiting", "Communication"],
      experienceMin: 1,
      experienceMax: 3,
      salaryMin: 500000,
      salaryMax: 850000,
      location: "Delhi NCR",
      workMode: "Hybrid",
      jobType: "FULL_TIME",
    },
    {
      companyId: cloudNova.id,
      title: "HR Operations & People Partner",
      description: "Handle HR onboarding, payroll coordination, and employee engagement.",
      requirements: "HR, HRIS, Operations.",
      skillsRequired: ["HR", "HRIS", "Operations"],
      experienceMin: 2,
      experienceMax: 5,
      salaryMin: 700000,
      salaryMax: 1100000,
      location: "Bengaluru",
      workMode: "Onsite",
      jobType: "FULL_TIME",
    },
    {
      companyId: growthPulse.id,
      title: "Junior HR Recruiter (Fresher)",
      description: "Source candidates, schedule interviews, and support HR pipelines.",
      requirements: "HR, Communication, LinkedIn.",
      skillsRequired: ["HR", "Communication"],
      experienceMin: 0,
      experienceMax: 1,
      salaryMin: 350000,
      salaryMax: 550000,
      location: "Pune",
      workMode: "Onsite",
      jobType: "FULL_TIME",
    },
    {
      companyId: growthPulse.id,
      title: "Digital Marketing & SEO Specialist",
      description: "Scale organic Marketing funnels, SEO, and paid acquisition.",
      requirements: "Marketing, SEO, Google Ads.",
      skillsRequired: ["Marketing", "SEO", "Analytics"],
      experienceMin: 1,
      experienceMax: 3,
      salaryMin: 550000,
      salaryMax: 900000,
      location: "Mumbai",
      workMode: "Remote",
      jobType: "FULL_TIME",
    },
    {
      companyId: growthPulse.id,
      title: "Brand Marketing & PR Strategist",
      description: "Lead brand Marketing campaigns, PR outreach, and content launches.",
      requirements: "Marketing, PR, Content Strategy.",
      skillsRequired: ["Marketing", "PR", "Content"],
      experienceMin: 2,
      experienceMax: 5,
      salaryMin: 800000,
      salaryMax: 1300000,
      location: "Delhi NCR",
      workMode: "Hybrid",
      jobType: "FULL_TIME",
    },
    {
      companyId: growthPulse.id,
      title: "Growth Marketing Internship",
      description: "Support social Marketing, campaign reporting, and copywriting.",
      requirements: "Marketing, Social Media, Communication.",
      skillsRequired: ["Marketing", "Communication"],
      experienceMin: 0,
      experienceMax: 1,
      salaryMin: 180000,
      salaryMax: 300000,
      location: "Remote",
      workMode: "Remote",
      jobType: "INTERNSHIP",
    },
    {
      companyId: growthPulse.id,
      title: "B2B Sales & Key Account Executive",
      description: "Drive enterprise Sales pipeline, demos, and annual contract closures.",
      requirements: "Sales, B2B, CRM, Negotiation.",
      skillsRequired: ["Sales", "CRM", "Negotiation"],
      experienceMin: 1,
      experienceMax: 4,
      salaryMin: 700000,
      salaryMax: 1400000,
      location: "Bengaluru",
      workMode: "Hybrid",
      jobType: "FULL_TIME",
    },
    {
      companyId: growthPulse.id,
      title: "Inside Sales & Lead Gen Associate",
      description: "Qualify inbound Sales leads and book enterprise discovery calls.",
      requirements: "Sales, Communication, CRM.",
      skillsRequired: ["Sales", "CRM", "Communication"],
      experienceMin: 0,
      experienceMax: 2,
      salaryMin: 400000,
      salaryMax: 700000,
      location: "Pune",
      workMode: "Onsite",
      jobType: "FULL_TIME",
    },
    {
      companyId: cloudNova.id,
      title: "Enterprise SaaS Sales Manager",
      description: "Manage regional Sales quotas and strategic partner accounts.",
      requirements: "Sales, SaaS, Enterprise.",
      skillsRequired: ["Sales", "SaaS", "Account Management"],
      experienceMin: 3,
      experienceMax: 7,
      salaryMin: 1400000,
      salaryMax: 2400000,
      location: "Mumbai",
      workMode: "Hybrid",
      jobType: "FULL_TIME",
    },
    {
      companyId: growthPulse.id,
      title: "Regional Sales & Partnerships Lead",
      description: "Expand B2B Sales channels across metro cities.",
      requirements: "Sales, Partnerships, B2B.",
      skillsRequired: ["Sales", "B2B", "Negotiation"],
      experienceMin: 2,
      experienceMax: 5,
      salaryMin: 900000,
      salaryMax: 1500000,
      location: "Hyderabad",
      workMode: "Onsite",
      jobType: "FULL_TIME",
    },
    {
      companyId: growthPulse.id,
      title: "Supply Chain & Logistics Operations Lead",
      description: "Optimize vendor SLAs, inventory Operations, and dispatch timelines.",
      requirements: "Operations, Supply Chain, Excel.",
      skillsRequired: ["Operations", "Supply Chain", "Excel"],
      experienceMin: 2,
      experienceMax: 5,
      salaryMin: 800000,
      salaryMax: 1300000,
      location: "Delhi NCR",
      workMode: "Onsite",
      jobType: "FULL_TIME",
    },
    {
      companyId: growthPulse.id,
      title: "Branch & Site Operations Coordinator",
      description: "Coordinate daily Operations, vendor tracking, and compliance audits.",
      requirements: "Operations, Coordination, Excel.",
      skillsRequired: ["Operations", "Excel", "Reporting"],
      experienceMin: 1,
      experienceMax: 3,
      salaryMin: 500000,
      salaryMax: 850000,
      location: "Chennai",
      workMode: "Onsite",
      jobType: "FULL_TIME",
    },
    {
      companyId: cloudNova.id,
      title: "Business Operations & Strategy Associate",
      description: "Streamline cross-team Operations and executive KPI dashboards.",
      requirements: "Operations, Analytics, SQL.",
      skillsRequired: ["Operations", "Analytics", "SQL"],
      experienceMin: 1,
      experienceMax: 3,
      salaryMin: 700000,
      salaryMax: 1150000,
      location: "Bengaluru",
      workMode: "Hybrid",
      jobType: "FULL_TIME",
    },
    {
      companyId: growthPulse.id,
      title: "Manufacturing Project & Operations Analyst",
      description: "Track plant Operations, procurement schedules, and cost metrics.",
      requirements: "Operations, Project Management, Excel.",
      skillsRequired: ["Operations", "Excel", "Procurement"],
      experienceMin: 2,
      experienceMax: 4,
      salaryMin: 750000,
      salaryMax: 1200000,
      location: "Pune",
      workMode: "Onsite",
      jobType: "FULL_TIME",
    },
  ];

  for (const v of vacancies) {
    const modeSuffix = (v as { workMode?: string }).workMode;
    const normalizedLocation =
      modeSuffix && !v.location.toLowerCase().includes(modeSuffix.toLowerCase())
        ? `${v.location} (${modeSuffix})`
        : v.location;
    const existingJob = await prisma.job.findFirst({ where: { title: v.title } });
    if (!existingJob) {
      await prisma.job.create({
        data: {
          companyId: v.companyId,
          postedById: recruiter.id,
          title: v.title,
          description: v.description,
          requirements: v.requirements,
          skillsRequired: JSON.stringify(v.skillsRequired),
          experienceMin: v.experienceMin,
          experienceMax: v.experienceMax,
          salaryMin: v.salaryMin,
          salaryMax: v.salaryMax,
          location: normalizedLocation,
          jobType: v.jobType,
          status: "ACTIVE",
          moderationStatus: "APPROVED",
        },
      });
    } else {
      await prisma.job.update({
        where: { id: existingJob.id },
        data: { location: normalizedLocation },
      });
    }
  }

  // --- BULK SEED 500+ VACANCIES ACROSS ALL FIELDS & BIG-TO-SMALL COMPANIES ---
  const extraCompanySpecs = [
    { name: "TCS Digital", industry: "IT Services & MNC", sizeLabel: "10000+" },
    { name: "Infosys Global", industry: "IT & Consulting", sizeLabel: "10000+" },
    { name: "Google India", industry: "Big Tech & AI", sizeLabel: "10000+" },
    { name: "Microsoft India", industry: "Cloud & Enterprise", sizeLabel: "10000+" },
    { name: "Amazon India", industry: "E-Commerce & Cloud", sizeLabel: "10000+" },
    { name: "Flipkart Commerce", industry: "Internet & Unicorn", sizeLabel: "5000+" },
    { name: "Razorpay Fintech", industry: "FinTech & Unicorn", sizeLabel: "1000-5000" },
    { name: "Zomato Hyperpure", industry: "Consumer Tech & Logistics", sizeLabel: "1000-5000" },
    { name: "HDFC Digital Bank", industry: "Banking & Finance", sizeLabel: "10000+" },
    { name: "Apollo HealthTech", industry: "Healthcare & Pharma", sizeLabel: "5000+" },
    { name: "SkillForge Edtech", industry: "Edtech & Training", sizeLabel: "200-500" },
    { name: "PixelCraft Studio", industry: "UI/UX & Design Agency", sizeLabel: "10-50" },
    { name: "LocalMart Logistics", industry: "Supply Chain & Startup", sizeLabel: "10-50" },
    { name: "SwiftCare Clinics", industry: "Healthcare Startup", sizeLabel: "10-50" },
    { name: "CodeSprout Labs", industry: "Early-Stage SaaS Startup", sizeLabel: "10-50" },
    { name: "NexaBuild Infra", industry: "Construction & Manufacturing", sizeLabel: "200-500" },
    { name: "LegalEase Advisory", industry: "Legal & Compliance", sizeLabel: "20-100" },
  ];

  const allCompanies = [finStack, cloudNova, growthPulse];
  for (const spec of extraCompanySpecs) {
    let comp = await prisma.company.findFirst({ where: { name: spec.name } });
    if (!comp) {
      comp = await prisma.company.create({
        data: {
          recruiterId: recruiter.id,
          name: spec.name,
          industry: spec.industry,
          sizeLabel: spec.sizeLabel,
          website: `https://${spec.name.toLowerCase().replace(/[^a-z0-9]/g, "")}.example.com`,
          description: `${spec.name} — ${spec.industry} hiring across India.`,
          moderationStatus: "APPROVED",
        },
      });
    }
    allCompanies.push(comp);
  }

  const existingCompanies = await prisma.company.findMany({ select: { id: true, name: true, industry: true } });
  const existingNames = new Set(existingCompanies.map((c) => c.name));

  const namedBigToSmall = [
    { name: "Wipro Technologies", industry: "MNCs", sizeLabel: "10000+" },
    { name: "HCLTech", industry: "MNCs", sizeLabel: "10000+" },
    { name: "Tech Mahindra", industry: "MNCs", sizeLabel: "10000+" },
    { name: "Accenture India", industry: "Fortune 500", sizeLabel: "10000+" },
    { name: "Deloitte India", industry: "Fortune 500", sizeLabel: "10000+" },
    { name: "Oracle India", industry: "Fortune 500", sizeLabel: "10000+" },
    { name: "Adobe India", industry: "Product", sizeLabel: "5000+" },
    { name: "Salesforce India", industry: "Product", sizeLabel: "5000+" },
    { name: "Zoho Corp", industry: "Product", sizeLabel: "10000+" },
    { name: "Freshworks", industry: "Product", sizeLabel: "5000+" },
    { name: "Postman", industry: "Unicorns", sizeLabel: "1000-5000" },
    { name: "BrowserStack", industry: "Unicorns", sizeLabel: "1000-5000" },
    { name: "Swiggy", industry: "Unicorns", sizeLabel: "5000+" },
    { name: "PhonePe", industry: "Fintech", sizeLabel: "5000+" },
    { name: "CRED", industry: "Fintech", sizeLabel: "1000-5000" },
    { name: "Zerodha", industry: "Fintech", sizeLabel: "1000-5000" },
    { name: "Groww", industry: "Fintech", sizeLabel: "1000-5000" },
    { name: "Paytm", industry: "Fintech", sizeLabel: "5000+" },
    { name: "ICICI Bank", industry: "Banking & Finance", sizeLabel: "10000+" },
    { name: "Axis Bank Digital", industry: "Banking & Finance", sizeLabel: "10000+" },
    { name: "Kotak Mahindra Tech", industry: "Banking & Finance", sizeLabel: "10000+" },
    { name: "Meesho", industry: "Internet", sizeLabel: "1000-5000" },
    { name: "Nykaa", industry: "Internet", sizeLabel: "1000-5000" },
    { name: "ShareChat", industry: "Internet", sizeLabel: "500-1000" },
    { name: "Practo", industry: "Healthcare", sizeLabel: "500-1000" },
    { name: "Tata 1mg", industry: "Healthcare", sizeLabel: "1000-5000" },
    { name: "PharmEasy", industry: "Healthcare", sizeLabel: "1000-5000" },
    { name: "PhysicsWallah", industry: "Edtech", sizeLabel: "1000-5000" },
    { name: "upGrad", industry: "Edtech", sizeLabel: "1000-5000" },
    { name: "Scaler Academy", industry: "Edtech", sizeLabel: "500-1000" },
  ];

  const sectors = [
    "Unicorns",
    "Healthcare",
    "Fintech",
    "Fortune 500",
    "Internet",
    "MNCs",
    "Banking & Finance",
    "Product",
    "Edtech",
    "Startups",
  ];
  const prefixes = [
    "Apex", "Nova", "Pulse", "Swift", "Zenith", "Vertex", "Quantum", "Bright", "Core", "Astra",
    "Velo", "Lumen", "Kinetix", "Scale", "Bridge", "Vector", "Cloud", "Data", "Fin", "Med",
    "Edu", "Spark", "Orbit", "Fusion", "Prime", "Next", "Rapid", "True", "Hyper", "Peak",
  ];
  const suffixes = [
    "Labs", "Tech", "Systems", "Solutions", "Ventures", "Digital", "Works", "AI", "Networks",
    "Analytics", "Global", "Soft", "Health", "Pay", "Commerce", "Hub", "Studio", "Dynamics",
  ];
  const sizeLabels = ["10-50", "50-200", "200-500", "1000-5000", "10000+"];

  const companiesToCreate: Array<{
    recruiterId: string;
    name: string;
    industry: string;
    sizeLabel: string;
    website: string;
    description: string;
    moderationStatus: string;
  }> = [];

  for (const item of namedBigToSmall) {
    if (!existingNames.has(item.name)) {
      existingNames.add(item.name);
      companiesToCreate.push({
        recruiterId: recruiter.id,
        name: item.name,
        industry: item.industry,
        sizeLabel: item.sizeLabel,
        website: `https://${item.name.toLowerCase().replace(/[^a-z0-9]/g, "")}.example.com`,
        description: `${item.name} — ${item.industry} hiring across India.`,
        moderationStatus: "APPROVED",
      });
    }
  }

  let genIdx = 0;
  while (existingNames.size < 515 && genIdx < 2000) {
    const p = prefixes[genIdx % prefixes.length];
    const s = suffixes[Math.floor(genIdx / prefixes.length) % suffixes.length];
    const num = Math.floor(genIdx / (prefixes.length * suffixes.length));
    const name = num > 0 ? `${p}${s} ${num + 1}` : `${p}${s}`;
    genIdx++;
    if (existingNames.has(name)) continue;
    existingNames.add(name);
    const sector = sectors[existingNames.size % sectors.length];
    const sizeLabel = sizeLabels[existingNames.size % sizeLabels.length];
    companiesToCreate.push({
      recruiterId: recruiter.id,
      name,
      industry: sector,
      sizeLabel,
      website: `https://${name.toLowerCase().replace(/[^a-z0-9]/g, "")}.example.com`,
      description: `${name} (${sector}, ${sizeLabel} employees) actively hiring.`,
      moderationStatus: "APPROVED",
    });
  }

  if (companiesToCreate.length > 0) {
    await prisma.company.createMany({ data: companiesToCreate });
  }

  const allDbCompanies = await prisma.company.findMany({
    select: { id: true, name: true, industry: true },
  });
  const jobsByCompany = await prisma.job.groupBy({
    by: ["companyId"],
    _count: { _all: true },
  });
  const companiesWithJobs = new Set(jobsByCompany.map((g) => g.companyId));
  const companiesMissingJobs = allDbCompanies.filter((c) => !companiesWithJobs.has(c.id));

  if (companiesMissingJobs.length > 0) {
    const fieldTemplates = [
      { title: "IT Support & Systems Engineer", skills: ["IT", "Linux", "Networking", "Cloud"], expMin: 0, expMax: 3, salMin: 400000, salMax: 850000, type: "FULL_TIME" },
      { title: "Full Stack IT Software Developer", skills: ["IT", "React", "Node.js", "TypeScript"], expMin: 1, expMax: 4, salMin: 800000, salMax: 1600000, type: "FULL_TIME" },
      { title: "Enterprise Java Backend Engineer", skills: ["Java", "Spring Boot", "SQL", "IT"], expMin: 2, expMax: 5, salMin: 1100000, salMax: 1900000, type: "FULL_TIME" },
      { title: "React Frontend & UI Developer", skills: ["React", "TypeScript", "Tailwind", "IT"], expMin: 0, expMax: 3, salMin: 600000, salMax: 1300000, type: "FULL_TIME" },
      { title: "Data Scientist & AI Engineer", skills: ["Data", "Python", "AI", "ML"], expMin: 1, expMax: 4, salMin: 1200000, salMax: 2200000, type: "FULL_TIME" },
      { title: "Business & Data Analyst", skills: ["Data", "Analyst", "SQL", "Excel"], expMin: 0, expMax: 3, salMin: 550000, salMax: 1100000, type: "FULL_TIME" },
      { title: "Cloud & DevOps Engineer", skills: ["Cloud", "DevOps", "AWS", "Docker"], expMin: 2, expMax: 6, salMin: 1300000, salMax: 2400000, type: "FULL_TIME" },
      { title: "QA Automation & SDET Engineer", skills: ["QA", "Playwright", "Java", "Testing"], expMin: 1, expMax: 4, salMin: 700000, salMax: 1400000, type: "FULL_TIME" },
      { title: "UI / UX Product Designer", skills: ["Designer", "Figma", "Prototyping", "Product"], expMin: 1, expMax: 4, salMin: 750000, salMax: 1500000, type: "FULL_TIME" },
      { title: "Product Manager (Growth & AI)", skills: ["Product", "Analytics", "Agile"], expMin: 2, expMax: 6, salMin: 1500000, salMax: 2800000, type: "FULL_TIME" },
      { title: "B2B Sales & Key Account Manager", skills: ["Sales", "CRM", "Negotiation"], expMin: 1, expMax: 5, salMin: 600000, salMax: 1500000, type: "FULL_TIME" },
      { title: "Digital Marketing & Brand Strategist", skills: ["Marketing", "SEO", "Content", "Analytics"], expMin: 0, expMax: 3, salMin: 450000, salMax: 1000000, type: "FULL_TIME" },
      { title: "HR Talent Partner & Recruiter", skills: ["HR", "Recruiting", "HRIS", "Communication"], expMin: 0, expMax: 4, salMin: 450000, salMax: 950000, type: "FULL_TIME" },
      { title: "Banking & Finance Risk Analyst", skills: ["Banking", "Finance", "Analyst", "Excel"], expMin: 1, expMax: 4, salMin: 700000, salMax: 1400000, type: "FULL_TIME" },
      { title: "Supply Chain & Operations Manager", skills: ["Operations", "Supply Chain", "Logistics"], expMin: 1, expMax: 5, salMin: 650000, salMax: 1300000, type: "FULL_TIME" },
      { title: "Healthcare Operations & Clinical Analyst", skills: ["Healthcare", "Operations", "Data"], expMin: 0, expMax: 3, salMin: 500000, salMax: 1000000, type: "FULL_TIME" },
      { title: "Edtech Academic Mentor & Curriculum Lead", skills: ["Edtech", "Communication", "Training"], expMin: 0, expMax: 3, salMin: 400000, salMax: 850000, type: "FULL_TIME" },
      { title: "Legal & Corporate Compliance Associate", skills: ["Legal", "Compliance", "Contracts"], expMin: 1, expMax: 4, salMin: 650000, salMax: 1300000, type: "FULL_TIME" },
      { title: "Customer Success & Support Specialist", skills: ["Customer Support", "CRM", "Communication"], expMin: 0, expMax: 2, salMin: 350000, salMax: 650000, type: "FULL_TIME" },
      { title: "Software & Analytics Graduate Intern", skills: ["IT", "Data", "Python", "Internship"], expMin: 0, expMax: 1, salMin: 200000, salMax: 360000, type: "INTERNSHIP" },
    ];

    const cityModes = [
      "Bengaluru (Hybrid)",
      "Delhi NCR (Onsite)",
      "Mumbai (Hybrid)",
      "Hyderabad (Onsite)",
      "Pune (Hybrid)",
      "Chennai (Onsite)",
      "Bengaluru (Remote)",
      "Remote",
    ];

    const bulkCompanyJobs = companiesMissingJobs.map((comp, i) => {
      const tpl = fieldTemplates[i % fieldTemplates.length];
      const loc = cityModes[i % cityModes.length];
      return {
        companyId: comp.id,
        postedById: recruiter.id,
        title: `${tpl.title} — ${comp.name}`,
        description: `Join ${comp.name} (${comp.industry || "Technology & Operations"}) in ${loc}. Build and scale ${tpl.skills.join(", ")}.`,
        requirements: `${tpl.expMin}+ years experience with ${tpl.skills.join(", ")}.`,
        skillsRequired: JSON.stringify(tpl.skills),
        experienceMin: tpl.expMin,
        experienceMax: tpl.expMax,
        salaryMin: tpl.salMin,
        salaryMax: tpl.salMax,
        location: loc,
        jobType: tpl.type,
        status: "ACTIVE",
        moderationStatus: "APPROVED",
      };
    });
    await prisma.job.createMany({ data: bulkCompanyJobs });
  }

  // --- ENSURE FRESHER + EXPERIENCED JOBS IN ALL MAJOR INDIAN CITIES ---
  const panIndiaCities = [
    "Bengaluru",
    "Delhi NCR",
    "Mumbai",
    "Hyderabad",
    "Pune",
    "Chennai",
    "Kolkata",
    "Ahmedabad",
    "Jaipur",
    "Noida",
    "Gurugram",
    "Chandigarh",
    "Indore",
    "Lucknow",
    "Kochi",
    "Bhubaneswar",
    "Nagpur",
    "Surat",
    "Coimbatore",
    "Vadodara",
    "Patna",
    "Bhopal",
    "Remote",
  ];

  const existingCityJobs = await prisma.job.findMany({
    where: { status: "ACTIVE", moderationStatus: "APPROVED" },
    select: { location: true, experienceMin: true },
  });

  const cityJobsToCreate: Array<{
    companyId: string;
    postedById: string;
    title: string;
    description: string;
    requirements: string;
    skillsRequired: string;
    experienceMin: number;
    experienceMax: number;
    salaryMin: number;
    salaryMax: number;
    location: string;
    jobType: string;
    status: string;
    moderationStatus: string;
  }> = [];

  for (let idx = 0; idx < panIndiaCities.length; idx++) {
    const city = panIndiaCities[idx];
    const comp = allDbCompanies[idx % allDbCompanies.length];
    const matching = existingCityJobs.filter((j) =>
      j.location.toLowerCase().includes(city.toLowerCase())
    );
    const hasFresher = matching.some((j) => j.experienceMin === 0);
    const hasExp = matching.some((j) => j.experienceMin > 0);

    if (!hasFresher) {
      cityJobsToCreate.push({
        companyId: comp.id,
        postedById: recruiter.id,
        title: `Graduate Software & Operations Trainee (Fresher) — ${city}`,
        description: `Fresher hiring in ${city} at ${comp.name}. Open for B.Tech, BCA, BBA, MBA & graduates across IT, Data, and Operations.`,
        requirements: "0-1 years experience. Strong communication, SQL, Java/Python, or MS Excel.",
        skillsRequired: JSON.stringify(["IT", "SQL", "Communication", "Python"]),
        experienceMin: 0,
        experienceMax: 1,
        salaryMin: 350000,
        salaryMax: 650000,
        location: city === "Remote" ? "Remote" : `${city} (Onsite)`,
        jobType: "FULL_TIME",
        status: "ACTIVE",
        moderationStatus: "APPROVED",
      });
    }

    if (!hasExp) {
      cityJobsToCreate.push({
        companyId: comp.id,
        postedById: recruiter.id,
        title: `Senior Full Stack & Cloud Engineer — ${city}`,
        description: `Experienced engineering & product opportunity in ${city} with ${comp.name}.`,
        requirements: "2-6 years experience in React, Node.js, Java, Cloud, and SQL.",
        skillsRequired: JSON.stringify(["React", "Node.js", "Java", "Cloud", "SQL"]),
        experienceMin: 2,
        experienceMax: 6,
        salaryMin: 1100000,
        salaryMax: 2000000,
        location: city === "Remote" ? "Remote" : `${city} (Hybrid)`,
        jobType: "FULL_TIME",
        status: "ACTIVE",
        moderationStatus: "APPROVED",
      });
    }
  }

  if (cityJobsToCreate.length > 0) {
    await prisma.job.createMany({ data: cityJobsToCreate });
  }

  // --- ENSURE EXTRA FRESHER + ALL EXPERIENCE BRACKETS ACROSS ALL FIELDS & WORK MODES ---
  const seniorCount = await prisma.job.count({ where: { experienceMin: { gte: 3 } } });
  if (seniorCount < 60) {
    const expTemplates = [
      { role: "Full Stack Developer", skills: ["React", "Node.js", "TypeScript", "IT"], expMin: 0, expMax: 1, salMin: 400000, salMax: 750000 },
      { role: "Software Engineer", skills: ["Java", "Python", "SQL", "IT"], expMin: 0, expMax: 1, salMin: 400000, salMax: 800000 },
      { role: "Data Analyst", skills: ["Data", "SQL", "Excel", "Python"], expMin: 0, expMax: 1, salMin: 380000, salMax: 700000 },
      { role: "HR & Talent Recruiter", skills: ["HR", "Recruiting", "Communication"], expMin: 0, expMax: 1, salMin: 320000, salMax: 550000 },
      { role: "Digital Marketing Executive", skills: ["Marketing", "SEO", "Content"], expMin: 0, expMax: 1, salMin: 350000, salMax: 600000 },
      { role: "B2B Sales Executive", skills: ["Sales", "CRM", "Communication"], expMin: 0, expMax: 1, salMin: 350000, salMax: 650000 },
      { role: "Lead Full Stack Architect", skills: ["Full Stack", "React", "Cloud", "IT"], expMin: 4, expMax: 8, salMin: 2000000, salMax: 3200000 },
      { role: "Principal DevOps & Cloud Engineer", skills: ["DevOps", "Cloud", "Kubernetes", "AWS"], expMin: 5, expMax: 9, salMin: 2200000, salMax: 3600000 },
      { role: "Senior Data Scientist & AI Lead", skills: ["Data", "AI", "ML", "Python"], expMin: 3, expMax: 7, salMin: 1800000, salMax: 3000000 },
      { role: "Senior Product Manager", skills: ["Product", "Analytics", "Strategy"], expMin: 4, expMax: 8, salMin: 2200000, salMax: 3500000 },
      { role: "Senior QA Automation Lead", skills: ["QA", "Playwright", "Java", "CI/CD"], expMin: 3, expMax: 6, salMin: 1400000, salMax: 2200000 },
      { role: "Regional Sales & Operations Head", skills: ["Sales", "Operations", "Supply Chain"], expMin: 5, expMax: 10, salMin: 1800000, salMax: 2800000 },
    ];
    const workModes = ["Remote", "Hybrid", "Onsite"];
    const extraExpJobs = [];
    for (let i = 0; i < 120; i++) {
      const tpl = expTemplates[i % expTemplates.length];
      const city = panIndiaCities[i % (panIndiaCities.length - 1)];
      const mode = workModes[i % workModes.length];
      const comp = allDbCompanies[i % allDbCompanies.length];
      extraExpJobs.push({
        companyId: comp.id,
        postedById: recruiter.id,
        title: `${tpl.role}${tpl.expMin === 0 ? " (Fresher)" : ""} — ${comp.name}`,
        description: `${tpl.expMin === 0 ? "Fresher" : `${tpl.expMin}-${tpl.expMax} yrs`} ${tpl.role} opening at ${comp.name} in ${city} (${mode}).`,
        requirements: `${tpl.expMin}-${tpl.expMax} years experience with ${tpl.skills.join(", ")}.`,
        skillsRequired: JSON.stringify(tpl.skills),
        experienceMin: tpl.expMin,
        experienceMax: tpl.expMax,
        salaryMin: tpl.salMin,
        salaryMax: tpl.salMax,
        location: mode === "Remote" ? `${city} (Remote)` : `${city} (${mode})`,
        jobType: "FULL_TIME",
        status: "ACTIVE",
        moderationStatus: "APPROVED",
      });
    }
    await prisma.job.createMany({ data: extraExpJobs });
  }

  // --- ENSURE CORE ROLES EXIST IN EVERY PAN-INDIA CITY (INCLUDING JAIPUR, INDORE, KOLKATA, ETC.) ---
  const coreCityRoles = [
    { role: "Software Engineer", skills: ["Java", "Python", "SQL", "IT"], expMin: 0, expMax: 3, salMin: 500000, salMax: 1100000 },
    { role: "Full Stack Developer", skills: ["React", "Node.js", "TypeScript", "IT"], expMin: 0, expMax: 3, salMin: 550000, salMax: 1200000 },
    { role: "Data Analyst", skills: ["Data", "SQL", "Excel", "Power BI"], expMin: 0, expMax: 2, salMin: 450000, salMax: 850000 },
    { role: "Data Scientist", skills: ["Data", "Python", "AI", "ML"], expMin: 1, expMax: 4, salMin: 900000, salMax: 1800000 },
    { role: "DevOps Engineer", skills: ["DevOps", "Cloud", "AWS", "Docker"], expMin: 1, expMax: 5, salMin: 900000, salMax: 1700000 },
    { role: "QA Automation Engineer", skills: ["QA", "Playwright", "Java", "Testing"], expMin: 0, expMax: 3, salMin: 450000, salMax: 900000 },
    { role: "UI / UX Designer", skills: ["Designer", "Figma", "Prototyping"], expMin: 0, expMax: 3, salMin: 500000, salMax: 1000000 },
    { role: "Product Manager", skills: ["Product", "Analytics", "Agile"], expMin: 2, expMax: 6, salMin: 1200000, salMax: 2400000 },
    { role: "HR Recruiter", skills: ["HR", "Recruiting", "Communication"], expMin: 0, expMax: 2, salMin: 360000, salMax: 650000 },
    { role: "Digital Marketing Executive", skills: ["Marketing", "SEO", "Content"], expMin: 0, expMax: 2, salMin: 360000, salMax: 700000 },
    { role: "B2B Sales Executive", skills: ["Sales", "CRM", "Negotiation"], expMin: 0, expMax: 3, salMin: 400000, salMax: 850000 },
    { role: "Banking & Finance Analyst", skills: ["Banking", "Finance", "Analyst", "Excel"], expMin: 0, expMax: 3, salMin: 450000, salMax: 900000 },
  ];

  const jaipurCheck = await prisma.job.count({
    where: { location: { contains: "Jaipur" }, title: { contains: "Software Engineer" } },
  });
  if (jaipurCheck === 0) {
    const modes = ["Remote", "Hybrid", "Onsite"];
    const cityRoleBatch = [];
    let counter = 0;
    for (const city of panIndiaCities) {
      for (const tpl of coreCityRoles) {
        const comp = allDbCompanies[counter % allDbCompanies.length];
        const mode = city === "Remote" ? "Remote" : modes[counter % modes.length];
        counter++;
        cityRoleBatch.push({
          companyId: comp.id,
          postedById: recruiter.id,
          title: `${tpl.role} — ${city}`,
          description: `${tpl.role} opening at ${comp.name} in ${city} (${mode}). Open for ${tpl.expMin === 0 ? "Freshers & Junior" : `${tpl.expMin}-${tpl.expMax} yrs`} candidates.`,
          requirements: `${tpl.expMin}-${tpl.expMax} years experience with ${tpl.skills.join(", ")}.`,
          skillsRequired: JSON.stringify(tpl.skills),
          experienceMin: tpl.expMin,
          experienceMax: tpl.expMax,
          salaryMin: tpl.salMin,
          salaryMax: tpl.salMax,
          location: city === "Remote" ? "Remote" : `${city} (${mode})`,
          jobType: "FULL_TIME",
          status: "ACTIVE",
          moderationStatus: "APPROVED",
        });
      }
    }
    await prisma.job.createMany({ data: cityRoleBatch });
  }

  console.log("Seeded:", { admin: admin.email, recruiter: recruiter.email, seeker: seeker.email });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
