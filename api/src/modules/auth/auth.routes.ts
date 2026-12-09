/**
 * Auth module — Route definitions for auth verification endpoints.
 * Mounts controllers with auth middleware for JWT verification.
 */

import { Router } from "express";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import {
  authMeController,
  verifyTokenController,
} from "./auth.controller.js";

const router = Router();

/**
 * GET /api/auth/me
 * Returns the authenticated user's profile.
 * Requires valid JWT.
 */
router.get("/me", authMiddleware, authMeController);

/**
 * POST /api/auth/verify
 * Verifies a JWT token (placeholder endpoint).
 * Requires valid JWT.
 */
router.post("/verify", authMiddleware, verifyTokenController);

export default router;
