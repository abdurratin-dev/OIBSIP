/**
 * Pizza module — Business logic for pizza catalog and ingredient retrieval.
 * References inventory items by ID for ingredient data.
 * Does NOT manage stock levels — that is the inventory module's responsibility.
 */

import { Request, Response } from "express";
import { PizzaVariety } from "./pizza.model.js";

/**
 * List all available pizza varieties.
 */
export async function createPizzaService(req : Request){
  const body = req.body;
  const createPizza = await PizzaVariety.create(body);
  return createPizza
}

/**
 * Get a single pizza variety by ID.
 */
export async function getPizzaVarietyByService(
){
  const variety = await PizzaVariety.find();
  if (!variety) {
    return null;
  }
  return variety
}
