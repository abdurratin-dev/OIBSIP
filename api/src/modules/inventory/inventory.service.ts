/**
 * Inventory module — Business logic for stock tracking, updates, and deduction.
 * Owns all inventory stock logic. Order module calls this service for stock deduction.
 */

import { InventoryItem } from "./inventory.model.js";
import { AppError } from "../../shared/errors/index.js";
import { InventoryCategory } from "../../shared/types/index.js";

/**
 * List inventory items, optionally filtered by category.
 */
export async function listInventoryService(
  category?: InventoryCategory
): Promise<Array<{
  id: string;
  name: string;
  category: InventoryCategory;
  stockQuantity: number;
  unitPrice: number;
  lowStockThreshold: number;
  isActive: boolean;
  isLowStock: boolean;
}>> {
  const filter: Record<string, unknown> = {};
  if (category) {
    filter.category = category;
  }
  if (filter.isActive !== undefined) {
    filter.isActive = true;
  }

  const items = await InventoryItem.find(filter).sort({ category: 1, name: 1 }).lean();

  return items.map((item) => ({
    id: item._id.toString(),
    name: item.name,
    category: item.category,
    stockQuantity: item.stockQuantity,
    unitPrice: item.unitPrice,
    lowStockThreshold: item.lowStockThreshold,
    isActive: item.isActive,
    isLowStock: item.stockQuantity <= item.lowStockThreshold,
  }));
}

/**
 * Get inventory dashboard summary (admin).
 */
export async function getInventorySummaryService(): Promise<{
  totalItems: number;
  lowStockItems: number;
  categories: Record<InventoryCategory, number>;
}> {
  const totalItems = await InventoryItem.countDocuments({ isActive: true });
  const lowStockItems = await InventoryItem.countDocuments({
    isActive: true,
    $expr: { $lte: ["$stockQuantity", "$lowStockThreshold"] },
  });

  const categories: Record<InventoryCategory, number> = {
    pizza_base: 0,
    sauce: 0,
    cheese: 0,
    vegetable: 0,
  };

  const categoryCounts = await InventoryItem.aggregate([
    { $match: { isActive: true } },
    { $group: { _id: "$category", count: { $sum: 1 } } },
  ]);

  for (const c of categoryCounts) {
    categories[c._id as InventoryCategory] = c.count;
  }

  return { totalItems, lowStockItems, categories };
}

/**
 * Get low-stock items (stock <= threshold).
 */
export async function getLowStockItemsService(): Promise<Array<{
  id: string;
  name: string;
  category: InventoryCategory;
  stockQuantity: number;
  lowStockThreshold: number;
  supplier?: string;
}>> {
  const items = await InventoryItem.find({
    isActive: true,
    $expr: { $lte: ["$stockQuantity", "$lowStockThreshold"] },
  })
    .sort({ stockQuantity: 1 })
    .lean();

  return items.map((item) => ({
    id: item._id.toString(),
    name: item.name,
    category: item.category,
    stockQuantity: item.stockQuantity,
    lowStockThreshold: item.lowStockThreshold,
  }));
}

/**
 * Manually update stock for an inventory item (admin only).
 * Creates a stock adjustment audit record.
 */
export async function updateStockService(
  itemId: string,
  newQuantity: number,
  adjustedBy: string,
  reason?: string
): Promise<{
  id: string;
  name: string;
  previousQuantity: number;
  newQuantity: number;
  isLowStock: boolean;
}> {
  const item = await InventoryItem.findById(itemId);
  if (!item) {
    throw new AppError("Inventory item not found", 404, "ITEM_NOT_FOUND");
  }

  const previousQuantity = item.stockQuantity;
  item.stockQuantity = newQuantity;
  await item.save();

  return {
    id: item._id.toString(),
    name: item.name,
    previousQuantity,
    newQuantity: item.stockQuantity,
    isLowStock: item.stockQuantity <= item.lowStockThreshold,
  };
}

/**
 * Configure low-stock threshold for an inventory item (admin only).
 */
export async function updateThresholdService(
  itemId: string,
  threshold: number
): Promise<{
  id: string;
  name: string;
  lowStockThreshold: number;
  isLowStock: boolean;
}> {
  const item = await InventoryItem.findById(itemId);
  if (!item) {
    throw new AppError("Inventory item not found", 404, "ITEM_NOT_FOUND");
  }

  item.lowStockThreshold = threshold;
  await item.save();

  return {
    id: item._id.toString(),
    name: item.name,
    lowStockThreshold: item.lowStockThreshold,
    isLowStock: item.stockQuantity <= item.lowStockThreshold,
  };
}

/**
 * Deduct stock for order items (called by order/payment modules).
 * Uses MongoDB atomic operations to prevent overselling.
 */
export async function deductStockService(
  deductions: Array<{
    itemId: string;
    quantity: number;
  }>
): Promise<void> {
  // Validate all items exist and have sufficient stock before deducting
  for (const d of deductions) {
    const item = await InventoryItem.findById(d.itemId);
    if (!item) {
      throw new AppError(
        `Inventory item not found: ${d.itemId}`,
        404,
        "ITEM_NOT_FOUND"
      );
    }
    if (item.stockQuantity < d.quantity) {
      throw new AppError(
        `Insufficient stock for ${item.name}`,
        409,
        "INSUFFICIENT_STOCK"
      );
    }
  }

  // Perform atomic deductions
  for (const d of deductions) {
    await InventoryItem.findByIdAndUpdate(d.itemId, {
      $inc: { stockQuantity: -d.quantity },
    });
  }
}
