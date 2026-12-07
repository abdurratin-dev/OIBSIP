/**
 * Route aggregator.
 * Mounts all route modules under the central API router.
 * Individual module routes will be registered here in later steps.
 */

import { Router } from "express";

const router = Router();

// Health-check endpoint (mounted directly on the root router)
router.get("/health", (_req, res) => {
  res.json({
    success: true,
    message: "Pizza Delivery API is running",
  });
});

// Module routes will be mounted here as they are implemented:
// router.use("/users", userRoutes);
// router.use("/pizza", pizzaRoutes);
// etc.

export default router;
