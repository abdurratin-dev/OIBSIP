/**
 * Admin module — Route definitions for admin endpoints.
 * All routes require JWT authentication and ADMIN role.
 */

import { Router } from "express";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { roleMiddleware } from "../../middlewares/role.middleware.js";
import {
  getAdminDashboardController,
  listAllOrdersAdminController,
  getAdminOrderByIdController,
  updateOrderStatusAdminController,
  listAllInventoryAdminController,
  updateStockAdminController,
  updateThresholdAdminController,
  provisionAdminAccountController,
  listAdminAccountsController,
  getAuditLogsController,
} from "./admin.controller.js";

const router = Router();

/**
 * GET /api/admin/dashboard — Admin dashboard overview (ADMIN only).
 */
router.get(
  "/dashboard",
  authMiddleware,
  roleMiddleware(["ADMIN"]),
  getAdminDashboardController
);

/**
 * GET /api/admin/orders — View all orders (ADMIN only).
 */
router.get(
  "/orders",
  authMiddleware,
  roleMiddleware(["ADMIN"]),
  listAllOrdersAdminController
);

/**
 * GET /api/admin/orders/:orderId — View a specific order (ADMIN only).
 */
router.get(
  "/orders/:orderId",
  authMiddleware,
  roleMiddleware(["ADMIN"]),
  getAdminOrderByIdController
);

/**
 * PUT /api/admin/orders/:orderId/status — Update order status (ADMIN only).
 */
router.put(
  "/orders/:orderId/status",
  authMiddleware,
  roleMiddleware(["ADMIN"]),
  updateOrderStatusAdminController
);

/**
 * GET /api/admin/inventory — List all inventory items (ADMIN only).
 */
router.get(
  "/inventory",
  authMiddleware,
  roleMiddleware(["ADMIN"]),
  listAllInventoryAdminController
);

/**
 * PUT /api/admin/inventory/:itemId/stock — Manual stock update (ADMIN only).
 */
router.put(
  "/inventory/:itemId/stock",
  authMiddleware,
  roleMiddleware(["ADMIN"]),
  updateStockAdminController
);

/**
 * PUT /api/admin/inventory/:itemId/threshold — Configure threshold (ADMIN only).
 */
router.put(
  "/inventory/:itemId/threshold",
  authMiddleware,
  roleMiddleware(["ADMIN"]),
  updateThresholdAdminController
);

/**
 * POST /api/admin/accounts — Provision new admin account (ADMIN only).
 */
router.post(
  "/accounts",
  authMiddleware,
  roleMiddleware(["ADMIN"]),
  provisionAdminAccountController
);

/**
 * GET /api/admin/accounts — List admin accounts (ADMIN only).
 */
router.get(
  "/accounts",
  authMiddleware,
  roleMiddleware(["ADMIN"]),
  listAdminAccountsController
);

/**
 * GET /api/admin/audit-logs — View system audit logs (ADMIN only).
 */
router.get(
  "/audit-logs",
  authMiddleware,
  roleMiddleware(["ADMIN"]),
  getAuditLogsController
);

export default router;
