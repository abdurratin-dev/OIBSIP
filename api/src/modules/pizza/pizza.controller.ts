/**
 * Pizza module — HTTP controller for pizza catalog endpoints.
 * Handles request/response for pizza variety listing.
 */

import { Request, Response, NextFunction } from "express";
import { createPizzaService, getPizzaVarietyByService } from "./pizza.service.js";

const asString = (val: string | string[] | undefined): string =>
  Array.isArray(val) ? val[0] : val || "";

/**
 * GET /api/pizza/varieties — List available pizza varieties.
 */
export async function createPizzaController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const varieties = await createPizzaService(req);
    res.send(varieties)
  } catch (error) {
    next(error);
  }
}

export async function getPizzaVarietyController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const variety = await getPizzaVarietyByService();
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
