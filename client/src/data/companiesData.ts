export interface CompanyCardItem {
  name: string;
  sector: string;
  rating: string;
  reviewsCount: string;
  headquarters: string;
  openJobs: number;
  query?: string;
  workMode?: string;
  highlights: string[];
}

export const TOP_COMPANIES: CompanyCardItem[] = [
  {
    name: "PayPulse Unicorn",
    sector: "Unicorns",
    rating: "4.5",
    reviewsCount: "1.8K Reviews",
    headquarters: "Bengaluru",
    openJobs: 8,
    query: "Full Stack",
    highlights: ["High-Growth Unicorn", "ESOPs & Bonus", "Hybrid Culture"],
  },
  {
    name: "MedCore Health AI",
    sector: "Healthcare",
    rating: "4.3",
    reviewsCount: "420 Reviews",
    headquarters: "Hyderabad / Remote",
    openJobs: 6,
    query: "Data",
    highlights: ["HealthTech & Diagnostics", "AI Analytics", "Medical Benefits"],
  },
  {
    name: "FinStack Labs",
    sector: "Fintech",
    rating: "4.4",
    reviewsCount: "640 Reviews",
    headquarters: "Bengaluru",
    openJobs: 9,
    query: "Java",
    highlights: ["FinTech Payments", "Modern TypeScript & Java", "ESOPs"],
  },
  {
    name: "GlobalScale Corp",
    sector: "Fortune 500",
    rating: "4.2",
    reviewsCount: "6.4K Reviews",
    headquarters: "Pune / Bengaluru",
    openJobs: 7,
    query: "Cloud",
    highlights: ["Enterprise Cloud", "Global Mobility", "401k / PF Match"],
  },
  {
    name: "StreamWave Digital",
    sector: "Internet",
    rating: "4.4",
    reviewsCount: "980 Reviews",
    headquarters: "Mumbai / Remote",
    openJobs: 8,
    query: "React",
    highlights: ["Consumer Internet", "React & Next.js", "Flexible Hours"],
  },
  {
    name: "Apex Global MNC",
    sector: "MNCs",
    rating: "4.1",
    reviewsCount: "8.5K Reviews",
    headquarters: "Hyderabad / Bengaluru",
    openJobs: 10,
    query: "Engineer",
    highlights: ["Fresher Training", "Global Projects", "Health Insurance"],
  },
  {
    name: "SafeLedger Finance",
    sector: "Banking & Finance",
    rating: "4.2",
    reviewsCount: "1.1K Reviews",
    headquarters: "Mumbai",
    openJobs: 6,
    query: "Analyst",
    highlights: ["Digital Banking", "Risk & Data Analytics", "Annual Bonus"],
  },
  {
    name: "CloudNova",
    sector: "Product",
    rating: "4.3",
    reviewsCount: "1.2K Reviews",
    headquarters: "Remote / Pune",
    openJobs: 9,
    query: "Product",
    highlights: ["Cloud & SaaS", "Flexible Hybrid", "Fast Growth"],
  },
  {
    name: "SkillForge Edtech",
    sector: "Edtech",
    rating: "4.1",
    reviewsCount: "530 Reviews",
    headquarters: "Delhi NCR / Remote",
    openJobs: 5,
    query: "Marketing",
    highlights: ["Learning Platforms", "Creator & Growth", "Remote Friendly"],
  },
  {
    name: "GrowthPulse Media",
    sector: "Startups",
    rating: "4.5",
    reviewsCount: "210 Reviews",
    headquarters: "Delhi NCR / Mumbai",
    openJobs: 7,
    workMode: "Remote",
    highlights: ["Non-Tech & Growth", "Direct Mentorship", "Performance Bonus"],
  },
];
