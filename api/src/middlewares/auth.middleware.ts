/**
 * Authentication middleware.
 * Verifies Better Auth JWTs via JWKS.
 * Placeholder — JWT verification logic will be implemented in a later step.
 */

import { Request, Response, NextFunction } from "express";

export function authMiddleware(
  _req: Request,
  _res: Response,
  next: NextFunction
): void {
  // JWT verification via Better Auth JWKS will be implemented here.
  // For now, this is a pass-through placeholder.
  next();
}
