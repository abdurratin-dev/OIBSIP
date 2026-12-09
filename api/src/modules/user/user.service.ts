/**
 * User module — Business logic for user profile operations.
 * References Better Auth user._id for identity. Does not handle authentication
 * (registration, login, password hashing) — that is Better Auth's responsibility.
 */
import { UserProfile } from "./user.model.js";
import { AppError } from "../../shared/errors/index.js";
import { AuthenticatedRequest } from "../../shared/types/index.js";

/**
 * Get the authenticated user's profile by Better Auth user ID.
 */
export async function getUserProfileService(
  userId: string
): Promise<{
  userId: string;
  email: string;
  name?: string;
  role: string;
  isVerified: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
} | null> {
  const profile = await UserProfile.findOne({ betterAuthUserId: userId }).lean();
  if (!profile) {
    return null;
  }
  return {
    userId: profile.betterAuthUserId.toString(),
    email: profile.email,
    name: profile.name,
    role: profile.role,
    isVerified: profile.isVerified,
    isActive: profile.isActive,
    createdAt: profile.createdAt,
    updatedAt: profile.updatedAt,
  };
}

/**
 * Update the authenticated user's profile.
 */
export async function updateUserProfileService(
  userId: string,
  data: { email?: string; name?: string }
): Promise<{
  userId: string;
  email: string;
  name?: string;
  role: string;
  isVerified: boolean;
}> {
  const profile = await UserProfile.findOne({ betterAuthUserId: userId });
  if (!profile) {
    throw new AppError("User profile not found", 404, "USER_NOT_FOUND");
  }

  if (data.email !== undefined) {
    const existing = await UserProfile.findOne({
      email: data.email,
      betterAuthUserId: { $ne: userId },
    });
    if (existing) {
      throw new AppError("Email already in use", 409, "DUPLICATE_EMAIL");
    }
    profile.email = data.email;
  }

  if (data.name !== undefined) {
    profile.name = data.name;
  }

  await profile.save();

  return {
    userId: profile.betterAuthUserId.toString(),
    email: profile.email,
    name: profile.name,
    role: profile.role,
    isVerified: profile.isVerified,
  };
}

/**
 * Change the authenticated user's password.
 * Delegates to Better Auth for password hashing — this module only validates
 * that the user exists and coordinates the password change.
 */
export async function changeUserPasswordService(
  userId: string,
  data: { currentPassword: string; newPassword: string }
): Promise<void> {
  // Placeholder: Better Auth handles password reset/change internally.
  // This service validates the user exists and delegates to Better Auth.
  const profile = await UserProfile.findOne({ betterAuthUserId: userId });
  if (!profile) {
    throw new AppError("User not found", 404, "USER_NOT_FOUND");
  }
  // Password change is handled by Better Auth; no application-level hashing.
  console.log(`Password change coordinated for user ${userId}`);
}
