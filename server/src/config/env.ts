import dotenv from "dotenv";
dotenv.config();

export const env = {
  PORT: Number(process.env.PORT || 5000),
  DATABASE_URL: process.env.DATABASE_URL || "file:./dev.db",
  JWT_SECRET: process.env.JWT_SECRET || "dev-jwt-secret-change-in-prod",
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET || "dev-refresh-secret-change-in-prod",
  AI_SERVICE_URL: process.env.AI_SERVICE_URL || "http://localhost:8000",
  AI_INTERNAL_API_KEY: process.env.AI_INTERNAL_API_KEY || "internal-ai-dev-key",
  REDIS_URL: process.env.REDIS_URL || "",
};
