import { NextFunction, Response } from "express";
import { AuthenticatedRequest } from "./auth";
import { fail } from "../utils/apiResponse";

export function authorizeRoles(...roles: Array<"SEEKER" | "RECRUITER" | "ADMIN">) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return fail(res, "Authentication required", 401);
    }
    if (!roles.includes(req.user.role)) {
      return fail(res, "Forbidden: insufficient role permissions", 403);
    }
    return next();
  };
}
