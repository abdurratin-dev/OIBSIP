/**
 * Auth module — Validation rules for auth-related requests.
 * Manual JavaScript/TypeScript validation — no Zod library.
 */

/**
 * Validates a JWT verification request body.
 * The auth module in Express handles JWT verification endpoints
 * (e.g., token refresh, user info from JWT).
 */
export function verifyTokenInput(data: unknown): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (!data || typeof data !== "object") {
    errors.push("Request body is required");
    return { valid: false, errors };
  }
  return { valid: errors.length === 0, errors };
}
