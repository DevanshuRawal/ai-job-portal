# Security & RBAC Report

## 1. Controls Tested
- **JWT Authentication & Tamper Detection:** `verifyJWT` middleware (`server/src/middlewares/auth.ts`) and `jwt.ts` unit tests.
- **Role-Based Access Control (RBAC):** `authorizeRoles(...)` (`server/src/middlewares/rbac.ts`) enforcing `SEEKER`, `RECRUITER`, and `ADMIN` boundaries.
- **Internal AI Service Protection:** `verify_internal_api_key` (`ai-service/app/core/security.py`) checking `x-internal-key`.
- **Input Sanitization & Rate Limiting:** Zod validation (`validate.ts`), Helmet headers, `express-rate-limit` (`120 req/min` API, `30 req/min` AI), and parameterized Prisma ORM queries.

## 2. Observed Test Results
- `jwt.test.ts` (3 unit tests — sign/verify access & refresh tokens, reject invalid token): **PASSED**.
- `password.test.ts` (2 unit tests — bcrypt hashing & mismatch rejection): **PASSED**.
- `test_rejects_missing_internal_api_key` (`ai-service`): **PASSED** (`401` returned).
- `enforces auth and RBAC on protected routes` (`server` Vitest): **PASSED** (`401` without token, `403` for `RECRUITER` on `/api/v1/admin/overview`).
- `blocks tampered JWT and enforces role boundaries` (`server` Vitest): **PASSED** (`401` on tampered JWT, `403` for `SEEKER` on `POST /api/v1/recruiter/jobs`).
- `handles SQLi/XSS-like search input safely`: **PASSED** (`200`, no injection or 500).
