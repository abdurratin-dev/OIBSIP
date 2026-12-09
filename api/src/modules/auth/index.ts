/**
 * Auth module — Authentication verification via Better Auth JWT.
 * Express verifies JWTs issued by Better Auth (Next.js) via JWKS.
 * Does NOT implement registration, login, password hashing, or JWT issuance.
 */

import authRoutes from "./auth.routes.js";

export { authRoutes };
export default authRoutes;
