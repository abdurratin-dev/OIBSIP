/**
 * Route aggregator.
 * Mounts all route modules under the central API router.
 * Individual module routes are registered here under the API version prefix.
 */

import { Router } from "express";
import { authRoutes } from "../modules/auth/index.js";
import { userRoutes } from "../modules/user/index.js";
import { inventoryRoutes } from "../modules/inventory/index.js";
import { paymentRoutes } from "../modules/payment/index.js";
import pizzaRoutes from "../modules/pizza/pizza.routes.ts";
import orderRoutes from "../modules/order/order.routes.ts";
import chatRoute from "../modules/ai/index.ts";
import adminRoutes from "../modules/admin/admin.routes.ts";

const router = Router();

// Health-check endpoint (mounted directly on the root router)
router.get("/health", (_req, res) => {
  res.json({
    success: true,
    message: "Pizza Delivery API is running",
  });
});

// Mount module routers
router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/pizza", pizzaRoutes);
router.use("/inventory", inventoryRoutes);
router.use("/orders", orderRoutes);
router.use("/payments", paymentRoutes);
router.use("/admin", adminRoutes);
router.use('/chatbot', chatRoute)

export default router;
