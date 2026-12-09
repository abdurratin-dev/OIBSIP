/**
 * Inventory module — HTTP controller for inventory endpoints.
 * Handles request/response for inventory listing, stock updates, and threshold config.
 */

import { Request, Response, NextFunction } from "express";
import {
  listInventoryService,
  getInventorySummaryService,
  getLowStockItemsService,
  updateStockService,
  updateThresholdService,
} from "./inventory.service.js";

const asString = (val: string | string[] | undefined): string =>
  Array.isArray(val) ? val[0] : val || "";

/**
 * GET /api/inventory/:category — List inventory items by category.
 * Used by pizza builder for ingredient options.
 */
export async function listInventoryByCategoryController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const items = await listInventoryService(asString(req.params.category) as any);
    res.json({
      success: true,
      data: items,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/admin/inventory — List all inventory items (admin).
 */
export async function listAllInventoryController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const items = await listInventoryService();
    res.json({
      success: true,
      data: items,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/admin/inventory/summary — Inventory dashboard summary (admin).
 */
export async function getInventorySummaryController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const summary = await getInventorySummaryService();
    res.json({
      success: true,
      data: summary,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/admin/inventory/low-stock — Get low-stock items (admin).
 */
export async function getLowStockItemsController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const items = await getLowStockItemsService();
    res.json({
      success: true,
      data: items,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * PUT /api/admin/inventory/:itemId/stock — Manual stock update (admin).
 */
export async function updateStockController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await updateStockService(
      asString(req.params.itemId),
      req.body.newQuantity,
      (req as { user?: { id?: string } }).user?.id || "system",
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
 * PUT /api/admin/inventory/:itemId/threshold — Configure low-stock threshold (admin).
 */
export async function updateThresholdController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await updateThresholdService(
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
