/**
 * Pizza module — Route definitions for pizza catalog endpoints.
 */

import { Router } from "express";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import { roleMiddleware } from "../../middlewares/role.middleware.js";
import {
  createPizzaController,
  listPizzaVarietiesController,
  getPizzaVarietyController,
} from "./pizza.controller.js";

const pizzaRoutes = Router();

/**
 * POST /api/pizza/varieties
 * Create a new pizza variety. Requires valid JWT (role: ADMIN).
 */
pizzaRoutes.post(
  "/",
  authMiddleware,
  roleMiddleware(["ADMIN"]),
  createPizzaController
);

/**
 * GET /api/pizza/varieties
 * List all pizza varieties. Requires valid JWT (role: USER).
 */
pizzaRoutes.get(
  "/",
  authMiddleware,
  listPizzaVarietiesController
);

/**
 * GET /api/pizza/varieties/:id
 * Get a single pizza variety by ID. Requires valid JWT (role: USER).
 */
pizzaRoutes.get(
  "/:id",
  authMiddleware,
  getPizzaVarietyController
);

export default pizzaRoutes;
