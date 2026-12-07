/**
 * Role-based authorization middleware.
 * Enforces USER/ADMIN role-based access.
 * Placeholder — role check logic will be implemented in a later step.
 */

import { Request, Response, NextFunction } from "express";

export function roleMiddleware(
  _allowedRoles: string[]
) {
  return (_req: Request, _res: Response, next: NextFunction): void => {
    // Role-based authorization will be implemented here.
    next();
  };
}
