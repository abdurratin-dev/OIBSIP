/**
 * Resource ownership middleware.
 * Enforces that users access only their own resources (e.g., orders).
 * Placeholder — ownership check logic will be implemented in a later step.
 */

import { Request, Response, NextFunction } from "express";

export function ownershipMiddleware(
  _getResourceOwnerId: (req: Request) => string | Promise<string>
) {
  return (_req: Request, _res: Response, next: NextFunction): void => {
    // Ownership verification will be implemented here.
    next();
  };
}
