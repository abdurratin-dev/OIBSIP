/**
 * User module — Validation rules for user profile requests.
 * Manual JavaScript/TypeScript validation — no Zod library.
 */
import { isNonEmptyString, isValidObjectId } from "../../shared/validators/common.validator.js";

/**
 * Validates user profile update request body.
 */
export function updateProfileInput(data: unknown): {
  valid: boolean;
  errors: Record<string, string>;
} {
  const errors: Record<string, string> = {};

  if (!data || typeof data !== "object") {
    errors.general = "Request body is required";
    return { valid: false, errors };
  }

  const d = data as Record<string, unknown>;

  if (d.email !== undefined && d.email !== null) {
    if (!isNonEmptyString(d.email)) {
      errors.email = "Email must be a non-empty string";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(d.email))) {
      errors.email = "Invalid email format";
    }
  }

  if (d.name !== undefined && !isNonEmptyString(d.name)) {
    errors.name = "Name must be a non-empty string";
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

/**
 * Validates password change request body.
 */
export function changePasswordInput(data: unknown): {
  valid: boolean;
  errors: Record<string, string>;
} {
  const errors: Record<string, string> = {};

  if (!data || typeof data !== "object") {
    errors.general = "Request body is required";
    return { valid: false, errors };
  }

  const d = data as Record<string, unknown>;

  if (!isNonEmptyString(d.currentPassword)) {
    errors.currentPassword = "Current password is required";
  }

  if (!isNonEmptyString(d.newPassword)) {
    errors.newPassword = "New password is required";
  } else if ((d.newPassword as string).length < 8) {
    errors.newPassword = "New password must be at least 8 characters";
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

/**
 * Validates a MongoDB ObjectId parameter.
 */
export function orderIdParam(id: unknown): {
  valid: boolean;
  error?: string;
} {
  if (!isValidObjectId(id)) {
    return { valid: false, error: "Invalid order ID" };
  }
  return { valid: true };
}
