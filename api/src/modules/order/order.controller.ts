/**
 * Order module — HTTP controller for order endpoints.
 * Handles request/response for order placement, listing, tracking, and admin status updates.
 */

import { Request, Response, NextFunction } from "express";
import {
  createOrderService,
  getOrderByIdService,
  listOrdersForUserService,
  listAllOrdersService,
  updateOrderStatusService,
} from "./order.service.js";
import { AuthenticatedRequest } from "../../shared/types/index.js";

const asString = (val: string | string[] | undefined): string =>
  Array.isArray(val) ? val[0] : val || "";

/**
 * POST /api/orders — Place a new order.
 */
export async function createOrderController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authReq = req as unknown as AuthenticatedRequest;
    const result = await createOrderService({
      userId: authReq.userId,
      items: req.body.items,
      deliveryAddress: req.body.deliveryAddress,
    });
    res.status(201).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/orders — View own order history.
 */
export async function listOrdersForUserController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authReq = req as unknown as AuthenticatedRequest;
    const orders = await listOrdersForUserService(authReq.userId);
    res.json({
      success: true,
      data: orders,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/orders/:orderId — Track a specific order.
 */
export async function getOrderByIdController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authReq = req as unknown as AuthenticatedRequest;
    const order = await getOrderByIdService(asString(req.params.orderId));
    if (!order) {
      res.status(404).json({
        success: false,
        error: { code: "NOT_FOUND", message: "Order not found" },
      });
      return;
    }
    // Ownership check: user can only view their own orders
    if (order.userId !== authReq.userId && authReq.role !== "ADMIN") {
      res.status(403).json({
        success: false,
        error: { code: "FORBIDDEN", message: "Access to this order is denied" },
      });
      return;
    }
    res.json({
      success: true,
      data: order,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/admin/orders — View all customer orders (admin only).
 */
export async function listAllOrdersController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const orders = await listAllOrdersService();
    res.json({
      success: true,
      data: orders,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/admin/orders/:orderId — View a specific order (admin only).
 */
export async function getAdminOrderByIdController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const order = await getOrderByIdService(asString(req.params.orderId));
    if (!order) {
      res.status(404).json({
        success: false,
        error: { code: "NOT_FOUND", message: "Order not found" },
      });
      return;
    }
    res.json({
      success: true,
      data: order,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * PUT /api/admin/orders/:orderId/status — Update order status (admin only).
 */
export async function updateOrderStatusController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authReq = req as unknown as AuthenticatedRequest;
    const result = await updateOrderStatusService(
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
