/**
 * Pizza module — Route definitions for pizza catalog endpoints.
 */

import { Router } from "express";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import {
  createPizzaController,
  getPizzaVarietyController,
} from "./pizza.controller.js";

const pizzaRoutes = Router();

/**
 * GET /api/pizza/varieties
 * List available pizza varieties. Requires valid JWT (role: USER).
 */
pizzaRoutes.post("/", authMiddleware, createPizzaController);

pizzaRoutes.get("/", authMiddleware, getPizzaVarietyController);

export default pizzaRoutes;
