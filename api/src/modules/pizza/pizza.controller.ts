/**
 * Pizza module — HTTP controller for pizza catalog endpoints.
 * Handles request/response for pizza variety listing and creation.
 */

import { Request, Response, NextFunction } from "express";
import {
  createPizzaService,
  listPizzaVarietiesService,
  getPizzaVarietyByIdService,
} from "./pizza.service.js";
import { createPizzaInput } from "./pizza.validation.js";

const asString = (val: string | string[] | undefined): string =>
  Array.isArray(val) ? val[0] : val || "";

/**
 * POST /api/pizza/varieties — Create a new pizza variety (admin only).
 */
export async function createPizzaController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const validation = createPizzaInput(req.body);
    if (!validation.valid) {
      res.status(400).json({
        success: false,
        error: { code: "VALIDATION_ERROR", message: "Invalid pizza data", details: validation.errors },
      });
      return;
    }

    const result = await createPizzaService(req.body as never);
    res.status(201).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/pizza/varieties — List all pizza varieties.
 */
export async function listPizzaVarietiesController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const varieties = await listPizzaVarietiesService();
    res.json({
      success: true,
      data: varieties,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/pizza/varieties/:id — Get a single pizza variety by ID.
 */
export async function getPizzaVarietyController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const variety = await getPizzaVarietyByIdService(asString(req.params.id));
    if (!variety) {
      res.status(404).json({
        success: false,
        error: { code: "NOT_FOUND", message: "Pizza variety not found" },
      });
      return;
    }
    res.json({
      success: true,
      data: variety,
    });
  } catch (error) {
    next(error);
  }
}
