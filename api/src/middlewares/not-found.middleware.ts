/**
 * Not-found middleware handler.
 * Returns a 404 JSON response for any unmatched route.
 */

import { Request, Response, NextFunction } from "express";

export function notFoundMiddleware(
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  res.status(404).json({
    success: false,
    error: {
      code: "NOT_FOUND",
      message: "Route not found",
    },
  });
}
