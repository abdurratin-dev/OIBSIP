import { Request, Response, NextFunction } from "express";
import { createRemoteJWKSet, jwtVerify } from "jose";
import { config } from "../config/index.js";
import { AppError } from "../shared/errors/index.js";
import { AuthenticatedRequest, Role } from "../shared/types/index.js";

// ---------------------------------------------------------------------------
// Real JWT verification (Better Auth JWT + JWKS) — see docs/14, section 3.
// ---------------------------------------------------------------------------

/** Better Auth exposes the public key set at `<BETTER_AUTH_URL>/api/auth/jwks`. */
const JWKS_URL = `${config.betterAuthUrl}/api/auth/jwks`;

/** Asymmetric algorithms only — symmetric/`none` algorithms are rejected. */
const ALLOWED_ALGORITHMS = ["EdDSA", "RS256", "PS256", "ES256"];

let remoteJwks: ReturnType<typeof createRemoteJWKSet> | null = null;

/**
 * Returns a cached remote JWKS. jose caches the fetched key set and only
 * re-fetches after `cooldownDuration` when an unknown `kid` is presented.
 */

function getRemoteJwks(): ReturnType<typeof createRemoteJWKSet> {
  if (!remoteJwks) {
    remoteJwks = createRemoteJWKSet(new URL(JWKS_URL), {
      cooldownDuration: 30_000,
      cacheMaxAge: 600_000,
    });
  }
  return remoteJwks;
}

function isJwksInfrastructureError(error: unknown): boolean {
  // fetch() network failures surface as TypeError (e.g. ECONNREFUSED).
  if (error instanceof TypeError) return true;
  // jose raises errors mentioning the JWKS response for non-200/unparseable bodies.
  if (error instanceof Error && error.message.includes("JSON Web Key Set")) {
    return true;
  }
  return false;
}

export async function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
){
  try {
    const authorization = req.headers.authorization;
    const token =
      authorization && authorization.startsWith("Bearer ")
        ? authorization.slice(7).trim()
        : "";

    if (!token) {
      throw new AppError(
        "Authentication token missing",
        401,
        "UNAUTHENTICATED",
      );
    }

    try {
      const { payload } = await jwtVerify(token, getRemoteJwks(), {
        algorithms: ALLOWED_ALGORITHMS,
      });

      if (!payload.sub) {
        throw new AppError(
          "Invalid authentication token",
          401,
          "UNAUTHENTICATED",
        );
      }

      const authReq = req as unknown as AuthenticatedRequest;
      authReq.userId = payload.sub;
      console.log(authReq);
      // Better Auth issues role claims of "ADMIN" | "CUSTOMER"; the shared Role
      // type only models "USER" | "ADMIN". Keep the raw claim so role checks
      // compare against the caller-provided allow-list exactly as issued.
      authReq.role = (
        typeof payload.role === "string" ? payload.role : ""
      ) as Role;
      authReq.email = typeof payload.email === "string" ? payload.email : "";

      next();
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      if (isJwksInfrastructureError(error)) {
        console.error(
          "JWKS endpoint unavailable:",
          error instanceof Error ? error.message : error,
        );
        throw new AppError(
          "Authentication service unavailable",
          503,
          "AUTH_SERVICE_UNAVAILABLE",
        );
      }
      console.error(
        "JWT verification failed:",
        error instanceof Error ? error.message : error,
      );
      throw new AppError(
        "Invalid or expired authentication token",
        401,
        "UNAUTHENTICATED",
      );
    }
  } catch (error) {
    next(error);
  }
  next();
}
