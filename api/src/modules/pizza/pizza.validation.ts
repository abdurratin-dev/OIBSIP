/**
 * Pizza module — Validation rules for pizza-related requests.
 * Manual JavaScript/TypeScript validation — no Zod library.
 */
import { isValidObjectId } from "../../shared/validators/common.validator.js";

/**
 * Validates pizza builder selection input (base, sauce, cheese, vegetables).
 */
export function pizzaBuilderInput(data: unknown): {
  valid: boolean;
  errors: Record<string, string>;
} {
  const errors: Record<string, string> = {};

  if (!data || typeof data !== "object") {
    errors.general = "Request body is required";
    return { valid: false, errors };
  }

  const d = data as Record<string, unknown>;

  if (!isValidObjectId(d.baseId)) {
    errors.baseId = "Valid base ID is required";
  }
  if (!isValidObjectId(d.sauceId)) {
    errors.sauceId = "Valid sauce ID is required";
  }
  if (!isValidObjectId(d.cheeseId)) {
    errors.cheeseId = "Valid cheese ID is required";
  }

  if (d.vegetableIds !== undefined) {
    if (!Array.isArray(d.vegetableIds)) {
      errors.vegetableIds = "Vegetable IDs must be an array";
    } else {
      for (const vid of d.vegetableIds) {
        if (!isValidObjectId(vid)) {
          errors.vegetableIds = "Invalid vegetable ID in selection";
          break;
        }
      }
    }
  }

  if (d.quantity !== undefined) {
    if (
      typeof d.quantity !== "number" ||
      !Number.isInteger(d.quantity) ||
      d.quantity < 1
    ) {
      errors.quantity = "Quantity must be a positive integer";
    }
  }

  return { valid: Object.keys(errors).length === 0, errors };
}
