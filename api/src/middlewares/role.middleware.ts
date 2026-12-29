/**
 * Role-based authorization middleware.
 * Enforces USER/ADMIN role-based access.
 *
 * `roleMiddleware` is the shared placeholder used by all role-protected routes
 * (role check logic will be implemented in a later step — see docs/14).
 * `enforceRoleMiddleware` performs the real check against the role claim set by
 * `verifyJwtMiddleware`. Routes opt into it explicitly until `roleMiddleware`
 * itself is implemented globally, so routes that are not ready for real
 * enforcement keep their current behavior.
 */

import { Request, Response, NextFunction } from "express";
import { AppError } from "../shared/errors/index.js";
import { AuthenticatedRequest } from "../shared/types/index.js";

export function roleMiddleware(
  _allowedRoles: string[]
) {
  return (_req: Request, _res: Response, next: NextFunction): void => {
    // Role-based authorization will be implemented here.
    next();
  };
}

/**
 * Real role authorization — requires an identity attached by
 * `verifyJwtMiddleware` and checks it against the allowed roles.
 * Denies by default: missing identity → 401, missing/unknown role → 403.
 */
export function enforceRoleMiddleware(allowedRoles: readonly string[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    try {
      const authReq = req as unknown as AuthenticatedRequest;

      if (!authReq.userId) {
        throw new AppError("User not authenticated", 401, "UNAUTHENTICATED");
      }
      if (!authReq.role || !allowedRoles.includes(authReq.role)) {
        throw new AppError("Access denied", 403, "FORBIDDEN");
      }

      next();
    } catch (error) {
      next(error);
    }
  };
}
