import { Router } from "express";
import { z } from "zod";
import { prisma } from "../../config/db";
import { validate } from "../../middlewares/validate";
import { comparePassword, hashPassword } from "../../utils/password";
import { signAccessToken, signRefreshToken, verifyRefreshToken } from "../../utils/jwt";
import { fail, ok } from "../../utils/apiResponse";

const router = Router();

const registerSchema = z.object({
  fullName: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(["SEEKER", "RECRUITER"]).default("SEEKER"),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const emailLoginSchema = z.object({
  email: z.string().email(),
  fullName: z.string().min(2).optional(),
  role: z.enum(["SEEKER", "RECRUITER"]).default("SEEKER"),
});

router.post("/register", validate(registerSchema), async (req, res) => {
  const { fullName, email, password, role } = req.body;
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return fail(res, "Email is already registered", 409);
  }
  const passwordHash = await hashPassword(password);
  const user = await prisma.user.create({
    data: { fullName, email, passwordHash, role },
  });

  if (role === "SEEKER") {
    await prisma.seekerProfile.create({ data: { userId: user.id } });
  }

  const payload = { userId: user.id, email: user.email, role: user.role as "SEEKER" | "RECRUITER" | "ADMIN" };
  return ok(
    res,
    {
      user: { id: user.id, fullName: user.fullName, email: user.email, role: user.role },
      accessToken: signAccessToken(payload),
      refreshToken: signRefreshToken(payload),
    },
    201
  );
});

router.post("/login", validate(loginSchema), async (req, res) => {
  const { email, password } = req.body;
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !(await comparePassword(password, user.passwordHash))) {
    return fail(res, "Invalid email or password", 401);
  }
  if (!user.isActive) {
    return fail(res, "Account is suspended. Contact admin.", 403);
  }
  const payload = { userId: user.id, email: user.email, role: user.role as "SEEKER" | "RECRUITER" | "ADMIN" };
  return ok(res, {
    user: { id: user.id, fullName: user.fullName, email: user.email, role: user.role },
    accessToken: signAccessToken(payload),
    refreshToken: signRefreshToken(payload),
  });
});

router.post("/email-login", validate(emailLoginSchema), async (req, res) => {
  const { email, fullName, role } = req.body;
  let user = await prisma.user.findUnique({ where: { email } });

  if (!user) {
    const derivedName = fullName || email.split("@")[0].replace(/[._-]+/g, " ");
    const passwordHash = await hashPassword(`direct-${Date.now()}-${Math.random()}`);
    user = await prisma.user.create({
      data: {
        fullName: derivedName,
        email,
        passwordHash,
        role,
        isVerified: true,
      },
    });
    if (role === "SEEKER") {
      await prisma.seekerProfile.create({ data: { userId: user.id } });
    }
  }

  if (!user.isActive) {
    return fail(res, "Account is suspended. Contact admin.", 403);
  }

  const payload = { userId: user.id, email: user.email, role: user.role as "SEEKER" | "RECRUITER" | "ADMIN" };
  return ok(res, {
    user: { id: user.id, fullName: user.fullName, email: user.email, role: user.role },
    accessToken: signAccessToken(payload),
    refreshToken: signRefreshToken(payload),
  });
});

router.post("/refresh", async (req, res) => {
  const { refreshToken } = req.body || {};
  if (!refreshToken) return fail(res, "refreshToken is required", 400);
  try {
    const decoded = verifyRefreshToken(refreshToken);
    const payload = { userId: decoded.userId, email: decoded.email, role: decoded.role };
    return ok(res, {
      accessToken: signAccessToken(payload),
      refreshToken: signRefreshToken(payload),
    });
  } catch {
    return fail(res, "Invalid refresh token", 401);
  }
});

export default router;
