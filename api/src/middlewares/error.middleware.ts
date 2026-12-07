/**
 * Centralized error handling middleware.
 * Catches errors thrown anywhere in the application and returns
 * a consistent JSON error response.
 */

import { Request, Response, NextFunction } from "express";
import { AppError } from "../shared/errors/index.js";

export function errorMiddleware(
  err: Error | AppError,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  const statusCode = err instanceof AppError ? err.statusCode : 500;
  const errorCode = err instanceof AppError ? err.errorCode : "INTERNAL_SERVER_ERROR";
  const message = err.message || "Internal Server Error";

  res.status(statusCode).json({
    success: false,
    error: {
      code: errorCode,
      message,
    },
  });
}
