import { NextFunction, Request, Response } from "express";
import { verifyAccessToken, JwtPayload } from "../utils/jwt";
import { fail } from "../utils/apiResponse";

export interface AuthenticatedRequest extends Request {
  user?: JwtPayload;
}

export function verifyJWT(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return fail(res, "Missing or invalid authorization token", 401);
  }
  try {
    const token = authHeader.slice(7);
    req.user = verifyAccessToken(token);
    return next();
  } catch {
    return fail(res, "Token expired or invalid", 401);
  }
}

export function optionalJWT(req: AuthenticatedRequest, _res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    try {
      req.user = verifyAccessToken(authHeader.slice(7));
    } catch {
      // ignore invalid optional token
    }
  }
  return next();
}
