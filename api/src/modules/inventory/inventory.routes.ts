/**
 * Inventory module — Route definitions for inventory endpoints.
 * Category listing routes are public (authenticated users).
 * Stock management routes are admin-only.
 */

import { Router } from "express";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { roleMiddleware } from "../../middlewares/role.middleware.js";
import {
  listInventoryByCategoryController,
  listAllInventoryController,
  getInventorySummaryController,
  getLowStockItemsController,
  updateStockController,
  updateThresholdController,
} from "./inventory.controller.js";

const router = Router();

/**
 * GET /api/inventory/bases
 * GET /api/inventory/sauces
 * GET /api/inventory/cheeses
 * GET /api/inventory/vegetables
 * List inventory items by category. Requires valid JWT (role: USER).
 */
router.get(
  "/:category",
  authMiddleware,
  listInventoryByCategoryController
);

/**
 * GET /api/admin/inventory — List all inventory items (admin only).
 */
router.get(
  "/admin/inventory",
  authMiddleware,
  roleMiddleware(["ADMIN"]),
  listAllInventoryController
);

/**
 * GET /api/admin/inventory/summary — Inventory dashboard summary (admin only).
 */
router.get(
  "/admin/inventory/summary",
  authMiddleware,
  roleMiddleware(["ADMIN"]),
  getInventorySummaryController
);

/**
 * GET /api/admin/inventory/low-stock — Get low-stock items (admin only).
 */
router.get(
  "/admin/inventory/low-stock",
  authMiddleware,
  roleMiddleware(["ADMIN"]),
  getLowStockItemsController
);

/**
 * PUT /api/admin/inventory/:itemId/stock — Manual stock update (admin only).
 */
router.put(
  "/admin/inventory/:itemId/stock",
  authMiddleware,
  roleMiddleware(["ADMIN"]),
  updateStockController
);

/**
 * PUT /api/admin/inventory/:itemId/threshold — Configure low-stock threshold (admin only).
 */
router.put(
  "/admin/inventory/:itemId/threshold",
  authMiddleware,
  roleMiddleware(["ADMIN"]),
  updateThresholdController
);

export default router;
