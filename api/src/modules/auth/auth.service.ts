/**
 * Auth module — Business logic for auth verification.
 * Express verifies Better Auth JWTs via JWKS. This module handles
 * token-based user lookup and verification business logic.
 * Does NOT implement registration, login, password hashing, or JWT issuance.
 */

import { AppError } from "../../shared/errors/index.js";
import { AuthenticatedRequest } from "../../shared/types/index.js";

/**
 * Extract and validate the authenticated user identity from a request.
 * The JWT has already been verified by authMiddleware; this extracts
 * the user identity attached to the request object.
 */
export function getAuthenticatedUser(
  req: AuthenticatedRequest
): { userId: string; role: string; email: string } {
  if (!req.userId) {
    throw new AppError("User not authenticated", 401, "UNAUTHENTICATED");
  }
  return {
    userId: req.userId,
    role: req.role,
    email: req.email,
  };
}

/**
 * Look up user profile data by Better Auth user ID.
 * Delegates to the user module service for profile details.
 */
export async function getUserProfile(userId: string): Promise<{
  userId: string;
  email: string;
  role: string;
  isVerified: boolean;
} | null> {
  // Placeholder: delegates to user service for profile lookup
  // This avoids cross-module model imports
  return null;
}
