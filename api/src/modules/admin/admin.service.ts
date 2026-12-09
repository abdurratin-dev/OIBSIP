/**
 * Admin module — Business logic for admin operations.
 * Delegates to order service and inventory service for business logic.
 * Admin module is an orchestration layer on top of existing modules.
 * Does NOT duplicate order or inventory business logic.
 */

import { AppError } from "../../shared/errors/index.js";
import { listAllOrdersService, updateOrderStatusService } from "../order/order.service.js";
import {
  listInventoryService,
  updateStockService,
  updateThresholdService,
  getInventorySummaryService,
  getLowStockItemsService,
} from "../inventory/inventory.service.js";

/**
 * Get admin dashboard overview.
 * Aggregates inventory summary and recent orders.
 */
export async function getAdminDashboardService(): Promise<{
  inventorySummary: {
    totalItems: number;
    lowStockItems: number;
    categories: Record<string, number>;
  };
  recentOrders: Array<{
    id: string;
    customerEmail: string;
    totalAmount: number;
    status: string;
    createdAt: Date;
  }>;
  lowStockAlerts: Array<{
    itemId: string;
    itemName: string;
    category: string;
    currentStock: number;
    threshold: number;
  }>;
}> {
  const [summary, lowStock] = await Promise.all([
    getInventorySummaryService(),
    getLowStockItemsService(),
  ]);

  return {
    inventorySummary: summary,
    recentOrders: [], // Would fetch from order service
    lowStockAlerts: lowStock.map((item) => ({
      itemId: item.id,
      itemName: item.name,
      category: item.category,
      currentStock: item.stockQuantity,
      threshold: item.lowStockThreshold,
    })),
  };
}

/**
 * List all orders (admin).
 * Delegates to order service.
 */
export async function listAllOrdersAdminService(): Promise<Array<{
  id: string;
  userId: string;
  status: string;
  paymentStatus: string;
  totalAmount: number;
  createdAt: Date;
}>> {
  return listAllOrdersService();
}

/**
 * Update order status (admin).
 * Delegates to order service.
 */
export async function updateOrderStatusAdminService(
  orderId: string,
  status: string,
  changedBy: string
): Promise<{
  id: string;
  fromStatus: string | undefined;
  toStatus: string;
}> {
  return updateOrderStatusService(orderId, status as any, changedBy);
}

/**
 * List all inventory items (admin).
 * Delegates to inventory service.
 */
export async function listAllInventoryAdminService(): Promise<Array<{
  id: string;
  name: string;
  category: string;
  stockQuantity: number;
  unitPrice: number;
  lowStockThreshold: number;
  isActive: boolean;
  isLowStock: boolean;
}>> {
  return listInventoryService();
}

/**
 * Update stock (admin).
 * Delegates to inventory service.
 */
export async function updateStockAdminService(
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
  return updateStockService(itemId, newQuantity, adjustedBy, reason);
}

/**
 * Update threshold (admin).
 * Delegates to inventory service.
 */
export async function updateThresholdAdminService(
  itemId: string,
  threshold: number
): Promise<{
  id: string;
  name: string;
  lowStockThreshold: number;
  isLowStock: boolean;
}> {
  return updateThresholdService(itemId, threshold);
}

/**
 * Provision a new admin account (admin only).
 * Placeholder — admin accounts are provisioned via secure server-side process.
 */
export async function provisionAdminAccountService(data: {
  email: string;
  password: string;
}): Promise<{
  userId: string;
  email: string;
  role: string;
  createdAt: Date;
}> {
  // Placeholder: Admin account provisioning would be implemented here
  // using secure server-side process (not Better Auth signUp)
  throw new AppError("Admin provisioning not yet implemented", 501, "NOT_IMPLEMENTED");
}

/**
 * List admin accounts (admin only).
 * Placeholder.
 */
export async function listAdminAccountsService(): Promise<Array<{
  id: string;
  email: string;
  role: string;
  createdAt: Date;
}>> {
  // Placeholder
  return [];
}

/**
 * View system audit logs (admin only).
 * Placeholder.
 */
export async function getAuditLogsService(): Promise<Array<{
  id: string;
  action: string;
  actorId: string;
  actorEmail: string;
  timestamp: Date;
}>> {
  // Placeholder
  return [];
}
