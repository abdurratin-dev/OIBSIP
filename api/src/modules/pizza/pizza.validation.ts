/**
 * Pizza module — Validation rules for pizza-related requests.
 * Manual JavaScript/TypeScript validation — no Zod library.
 */
import { isValidObjectId } from "../../shared/validators/common.validator.js";

/**
 * Validates pizza creation request body (admin only).
 */
export function createPizzaInput(data: unknown): {
  valid: boolean;
  errors: Record<string, string>;
} {
  const errors: Record<string, string> = {};

  if (!data || typeof data !== "object") {
    errors.general = "Request body is required";
    return { valid: false, errors };
  }

  const d = data as Record<string, unknown>;

  if (typeof d.name !== "string" || d.name.trim().length === 0) {
    errors.name = "Name is required and must be a non-empty string";
  } else if (d.name.trim().length > 100) {
    errors.name = "Name must be at most 100 characters";
  }

  if (d.description !== undefined && typeof d.description !== "string") {
    errors.description = "Description must be a string";
  } else if (d.description !== undefined && d.description.length > 500) {
    errors.description = "Description must be at most 500 characters";
  }

  if (typeof d.category !== "string" || d.category.trim().length === 0) {
    errors.category = "Category is required and must be a non-empty string";
  }

  if (
    typeof d.price !== "number" ||
    !Number.isFinite(d.price) ||
    d.price < 0
  ) {
    errors.price = "Price must be a non-negative number";
  }

  if (d.isAvailable !== undefined && typeof d.isAvailable !== "boolean") {
    errors.isAvailable = "isAvailable must be a boolean";
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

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
