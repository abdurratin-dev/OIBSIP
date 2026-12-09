/**
 * Payment module — Validation rules for payment requests.
 * Manual JavaScript/TypeScript validation — no Zod library.
 */
import { isValidObjectId } from "../../shared/validators/common.validator.js";

/**
 * Validates payment initiation request body.
 */
export function initiatePaymentInput(data: unknown): {
  valid: boolean;
  errors: Record<string, string>;
} {
  const errors: Record<string, string> = {};

  if (!data || typeof data !== "object") {
    errors.general = "Request body is required";
    return { valid: false, errors };
  }

  const d = data as Record<string, unknown>;

  if (!isValidObjectId(d.orderId)) {
    errors.orderId = "Valid order ID is required";
  }

  return { valid: Object.keys(errors).length === 0, errors };
}
