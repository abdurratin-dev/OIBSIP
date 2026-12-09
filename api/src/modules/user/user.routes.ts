/**
 * User module — Route definitions for user profile endpoints.
 * All routes require JWT authentication and enforce ownership (user accesses own data).
 */

import { Router } from "express";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import {
  getUserProfileController,
  updateUserProfileController,
  changeUserPasswordController,
} from "./user.controller.js";

const router = Router();

/**
 * GET /api/users/me
 * View own profile. Requires valid JWT (role: USER).
 */
router.get("/me", authMiddleware, getUserProfileController);

/**
 * PUT /api/users/me
 * Update own profile. Requires valid JWT (role: USER).
 */
router.put("/me", authMiddleware, updateUserProfileController);

/**
 * PUT /api/users/me/password
 * Change own password. Requires valid JWT (role: USER).
 */
router.put("/me/password", authMiddleware, changeUserPasswordController);

export default router;
