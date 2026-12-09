/**
 * User module — HTTP controller for user profile endpoints.
 * Handles request/response for profile view, update, and password change.
 * Authentication (JWT verification) is handled by authMiddleware.
 */

import { Request, Response, NextFunction } from "express";
import {
  getUserProfileService,
  updateUserProfileService,
  changeUserPasswordService,
} from "./user.service.js";
import { AuthenticatedRequest } from "../../shared/types/index.js";

/**
 * GET /api/users/me — View own profile.
 */
export async function getUserProfileController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authReq = req as unknown as AuthenticatedRequest;
    const profile = await getUserProfileService(authReq.userId);
    res.json({
      success: true,
      data: profile,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * PUT /api/users/me — Update own profile.
 */
export async function updateUserProfileController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authReq = req as unknown as AuthenticatedRequest;
    const result = await updateUserProfileService(authReq.userId, req.body);
    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * PUT /api/users/me/password — Change own password.
 */
export async function changeUserPasswordController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authReq = req as unknown as AuthenticatedRequest;
    await changeUserPasswordService(authReq.userId, req.body);
    res.json({
      success: true,
      message: "Password changed successfully",
    });
  } catch (error) {
    next(error);
  }
}
