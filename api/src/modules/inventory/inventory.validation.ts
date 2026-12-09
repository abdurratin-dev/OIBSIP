/**
 * Inventory module — Validation rules for inventory operations.
 * Manual JavaScript/TypeScript validation — no Zod library.
 */
import { isValidObjectId } from "../../shared/validators/common.validator.js";
import { InventoryCategory } from "../../shared/types/index.js";

/**
 * Validates stock update request body.
 */
export function updateStockInput(data: unknown): {
  valid: boolean;
  errors: Record<string, string>;
} {
  const errors: Record<string, string> = {};

  if (!data || typeof data !== "object") {
    errors.general = "Request body is required";
    return { valid: false, errors };
  }

  const d = data as Record<string, unknown>;

  if (d.newQuantity === undefined) {
    errors.newQuantity = "newQuantity is required";
  } else if (
    typeof d.newQuantity !== "number" ||
    !Number.isInteger(d.newQuantity) ||
    d.newQuantity < 0
  ) {
    errors.newQuantity = "newQuantity must be a non-negative integer";
  }

  if (d.reason !== undefined && typeof d.reason !== "string") {
    errors.reason = "reason must be a string";
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

/**
 * Validates threshold update request body.
 */
export function updateThresholdInput(data: unknown): {
  valid: boolean;
  errors: Record<string, string>;
} {
  const errors: Record<string, string> = {};

  if (!data || typeof data !== "object") {
    errors.general = "Request body is required";
    return { valid: false, errors };
  }

  const d = data as Record<string, unknown>;

  if (d.threshold === undefined) {
    errors.threshold = "threshold is required";
  } else if (
    typeof d.threshold !== "number" ||
    !Number.isInteger(d.threshold) ||
    d.threshold < 0
  ) {
    errors.threshold = "threshold must be a non-negative integer";
  }

  return { valid: Object.keys(errors).length === 0, errors };
}

/**
 * Validates inventory item ID parameter.
 */
export function inventoryItemIdParam(id: unknown): {
  valid: boolean;
  error?: string;
} {
  if (!isValidObjectId(id)) {
    return { valid: false, error: "Invalid inventory item ID" };
  }
  return { valid: true };
}

/**
 * Validates inventory category.
 */
export function inventoryCategory(category: unknown): {
  valid: boolean;
  error?: string;
  value?: InventoryCategory;
} {
  const validCategories: InventoryCategory[] = [
    "pizza_base",
    "sauce",
    "cheese",
    "vegetable",
  ];
  if (typeof category !== "string" || !validCategories.includes(category as InventoryCategory)) {
    return {
      valid: false,
      error: `Invalid category. Must be one of: ${validCategories.join(", ")}`,
    };
  }
  return { valid: true, value: category as InventoryCategory };
}
