/**
 * Auth module — HTTP controller for auth verification endpoints.
 * Handles request/response for JWT verification and user info endpoints.
 * Better Auth (in Next.js) handles registration, login, password reset.
 * Express only verifies JWTs via JWKS.
 */

import { Request, Response, NextFunction } from "express";
import { getAuthenticatedUser } from "./auth.service.js";

/**
 * GET /api/auth/me — Return the authenticated user's profile info.
 */
export function authMeController(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  try {
    const user = getAuthenticatedUser(req as never);
    res.json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/auth/verify — Verify a JWT token (placeholder for token verification).
 */
export function verifyTokenController(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  try {
    res.json({
      success: true,
      data: { valid: true },
    });
  } catch (error) {
    next(error);
  }
}
