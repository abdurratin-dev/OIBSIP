/**
 * Order module — Route definitions for order endpoints.
 * User routes enforce ownership (user accesses own data).
 * Admin routes require ADMIN role.
 */

import { Request, Response, Router } from "express";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { roleMiddleware } from "../../middlewares/role.middleware.js";
import {
  createOrderController,
  listOrdersForUserController,
  getOrderByIdController,
  listAllOrdersController,
  getAdminOrderByIdController,
  updateOrderStatusController,
} from "./order.controller.js";

const orderRoutes = Router();

/**
 * POST /api/orders — Place a new order (USER only).
 */
orderRoutes.post("/", authMiddleware, (req : Request,res : Response)=>{
  
});

/**
 * GET /api/orders — View own order history (USER only).
 */
orderRoutes.get("/", authMiddleware, listOrdersForUserController);

/**
 * GET /api/orders/:orderId — Track a specific order (USER + ownership, or ADMIN).
 */
orderRoutes.get("/:orderId", authMiddleware, getOrderByIdController);

/**
 * Admin order routes (ADMIN only).
 */

/**
 * GET /api/admin/orders — View all orders (ADMIN only).
 */
orderRoutes.get(
  "/admin/orders",
  authMiddleware,
  roleMiddleware(["ADMIN"]),
  listAllOrdersController
);

/**
 * GET /api/admin/orders/:orderId — View a specific order (ADMIN only).
 */
orderRoutes.get(
  "/admin/orders/:orderId",
  authMiddleware,
  roleMiddleware(["ADMIN"]),
  getAdminOrderByIdController
);

/**
 * PUT /api/admin/orders/:orderId/status — Update order status (ADMIN only).
 */
orderRoutes.put(
  "/admin/orders/:orderId/status",
  authMiddleware,
  roleMiddleware(["ADMIN"]),
  updateOrderStatusController
);

export default orderRoutes;
