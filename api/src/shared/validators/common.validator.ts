/**
 * Shared validation helpers used across multiple modules.
 * Manual JavaScript/TypeScript validation — no Zod library.
 */

/**
 * Validates that a value is a non-empty string.
 */
export function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

/**
 * Validates that a value is a valid MongoDB ObjectId string (24 hex chars).
 */
export function isValidObjectId(value: unknown): boolean {
  if (typeof value !== "string") return false;
  return /^[0-9a-fA-F]{24}$/.test(value);
}

/**
 * Validates that a value is a non-negative integer.
 */
export function isNonNegativeInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0;
}

/**
 * Validates that a value is a positive number.
 */
export function isPositiveNumber(value: unknown): value is number {
  return typeof value === "number" && isFinite(value) && value > 0;
}
