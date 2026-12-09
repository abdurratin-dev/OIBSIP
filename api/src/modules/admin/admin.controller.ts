/**
 * Admin module — HTTP controller for admin endpoints.
 * Handles request/response for admin dashboard, order management, inventory management.
 * All routes require ADMIN role.
 */

import { Request, Response, NextFunction } from "express";
import {
  getAdminDashboardService,
  listAllOrdersAdminService,
  updateOrderStatusAdminService,
  listAllInventoryAdminService,
  updateStockAdminService,
  updateThresholdAdminService,
  provisionAdminAccountService,
  listAdminAccountsService,
  getAuditLogsService,
} from "./admin.service.js";
import { AuthenticatedRequest } from "../../shared/types/index.js";

const asString = (val: string | string[] | undefined): string =>
  Array.isArray(val) ? val[0] : val || "";

/**
 * GET /api/admin/dashboard — Admin dashboard overview.
 */
export async function getAdminDashboardController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const data = await getAdminDashboardService();
    res.json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/admin/orders — View all orders (ADMIN only).
 */
export async function listAllOrdersAdminController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const orders = await listAllOrdersAdminService();
    res.json({
      success: true,
      data: orders,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/admin/orders/:orderId — View a specific order (ADMIN only).
 */
export async function getAdminOrderByIdController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    // This would call order service to get order by ID
    res.status(501).json({
      success: false,
      error: { code: "NOT_IMPLEMENTED", message: "Endpoint not yet implemented" },
    });
  } catch (error) {
    next(error);
  }
}

/**
 * PUT /api/admin/orders/:orderId/status — Update order status (ADMIN only).
 */
export async function updateOrderStatusAdminController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authReq = req as unknown as AuthenticatedRequest;
    const result = await updateOrderStatusAdminService(
      asString(req.params.orderId),
      req.body.status,
      authReq.userId
    );
    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/admin/inventory — List all inventory items (ADMIN only).
 */
export async function listAllInventoryAdminController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const items = await listAllInventoryAdminService();
    res.json({
      success: true,
      data: items,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * PUT /api/admin/inventory/:itemId/stock — Manual stock update (ADMIN only).
 */
export async function updateStockAdminController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authReq = req as unknown as AuthenticatedRequest;
    const result = await updateStockAdminService(
      asString(req.params.itemId),
      req.body.newQuantity,
      authReq.userId,
      req.body.reason
    );
    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * PUT /api/admin/inventory/:itemId/threshold — Configure threshold (ADMIN only).
 */
export async function updateThresholdAdminController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await updateThresholdAdminService(
      asString(req.params.itemId),
      req.body.threshold
    );
    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/admin/accounts — Provision new admin account (ADMIN only).
 */
export async function provisionAdminAccountController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await provisionAdminAccountService(req.body);
    res.status(201).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/admin/accounts — List admin accounts (ADMIN only).
 */
export async function listAdminAccountsController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const accounts = await listAdminAccountsService();
    res.json({
      success: true,
      data: accounts,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/admin/audit-logs — View system audit logs (ADMIN only).
 */
export async function getAuditLogsController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const logs = await getAuditLogsService();
    res.json({
      success: true,
      data: logs,
    });
  } catch (error) {
    next(error);
  }
}
