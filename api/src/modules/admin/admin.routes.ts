/**
 * Admin module — Route definitions for admin endpoints.
 * All routes require JWT authentication and ADMIN role.
 */

import { Router } from "express";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { roleMiddleware, enforceRoleMiddleware } from "../../middlewares/role.middleware.js";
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

const adminRoutes = Router();

adminRoutes.get(
  "/dashboard",
  authMiddleware,
  roleMiddleware(["ADMIN"]),
  enforceRoleMiddleware(["ADMIN"]),
  getAdminDashboardController
);

/**
 * GET /api/admin/orders — View all orders (ADMIN only).
 */
adminRoutes.get(
  "/orders",
  authMiddleware,
  roleMiddleware(["ADMIN"]),
  listAllOrdersAdminController
);

/**
 * GET /api/admin/orders/:orderId — View a specific order (ADMIN only).
 */
adminRoutes.get(
  "/orders/:orderId",
  authMiddleware,
  roleMiddleware(["ADMIN"]),
  getAdminOrderByIdController
);

/**
 * PUT /api/admin/orders/:orderId/status — Update order status (ADMIN only).
 */
adminRoutes.put(
  "/orders/:orderId/status",
  authMiddleware,
  roleMiddleware(["ADMIN"]),
  updateOrderStatusAdminController
);

/**
 * GET /api/admin/inventory — List all inventory items (ADMIN only).
 */
adminRoutes.get(
  "/inventory",
  authMiddleware,
  roleMiddleware(["ADMIN"]),
  listAllInventoryAdminController
);

/**
 * PUT /api/admin/inventory/:itemId/stock — Manual stock update (ADMIN only).
 */
adminRoutes.put(
  "/inventory/:itemId/stock",
  authMiddleware,
  roleMiddleware(["ADMIN"]),
  updateStockAdminController
);

/**
 * PUT /api/admin/inventory/:itemId/threshold — Configure threshold (ADMIN only).
 */
adminRoutes.put(
  "/inventory/:itemId/threshold",
  authMiddleware,
  roleMiddleware(["ADMIN"]),
  updateThresholdAdminController
);

/**
 * POST /api/admin/accounts — Provision new admin account (ADMIN only).
 */
adminRoutes.post(
  "/accounts",
  authMiddleware,
  roleMiddleware(["ADMIN"]),
  provisionAdminAccountController
);

/**
 * GET /api/admin/accounts — List admin accounts (ADMIN only).
 */
adminRoutes.get(
  "/accounts",
  authMiddleware,
  roleMiddleware(["ADMIN"]),
  listAdminAccountsController
);

/**
 * GET /api/admin/audit-logs — View system audit logs (ADMIN only).
 */
adminRoutes.get(
  "/audit-logs",
  authMiddleware,
  roleMiddleware(["ADMIN"]),
  getAuditLogsController
);

export default adminRoutes;
