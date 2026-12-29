/**
 * Admin module — Business logic for admin operations.
 * Delegates to order service and inventory service for business logic.
 * Admin module is an orchestration layer on top of existing modules.
 * Does NOT duplicate order or inventory business logic.
 *
 * The dashboard queries below are read-only reporting queries that span the
 * order, payment, and inventory collections. What counts as "paid" follows the
 * payment module's rules (order.paymentStatus is only set to "paid" after a
 * verified SSLCOMMERZ webhook — PAY-R005/PAY-R011 in docs/06).
 */

import mongoose, { PipelineStage } from "mongoose";
import { AppError } from "../../shared/errors/index.js";
import { listAllOrdersService, updateOrderStatusService } from "../order/order.service.js";
import { Order } from "../order/order.model.js";
import { PaymentTransaction } from "../payment/payment.model.js";
import {
  listInventoryService,
  updateStockService,
  updateThresholdService,
  getLowStockItemsService,
} from "../inventory/inventory.service.js";
import { ORDER_STATUS, PAYMENT_STATUS } from "../../shared/constants/constants.js";
import { InventoryCategory, PaymentStatus } from "../../shared/types/index.js";

// ---------------------------------------------------------------------------
// Dashboard response types
// ---------------------------------------------------------------------------

export interface AdminDashboardStats {
  /** Sum of totalAmount across successfully paid orders (BDT). */
  totalRevenue: number;
  totalOrders: number;
  /** Orders still awaiting first action (fulfillment status "Order Received"). */
  pendingOrders: number;
  lowStockItems: number;
}

export interface AdminRecentOrder {
  id: string;
  /** Display reference derived from the order ObjectId (orders have no number field). */
  orderNumber: string;
  customerName: string | null;
  customerEmail: string | null;
  amount: number;
  paymentStatus: PaymentStatus;
  paymentDate: string | null;
  paymentMethod: string | null;
  createdAt: string;
}

export interface AdminLowStockItem {
  id: string;
  name: string;
  availableQuantity: number;
  reorderThreshold: number;
  category: InventoryCategory;
}

export interface AdminRevenueDay {
  /** Calendar date (YYYY-MM-DD, UTC). */
  date: string;
  revenue: number;
  paidOrders: number;
}

export interface AdminDashboardData {
  stats: AdminDashboardStats;
  recentOrders: AdminRecentOrder[];
  lowStockItems: AdminLowStockItem[];
  revenueOverview: AdminRevenueDay[];
}

// ---------------------------------------------------------------------------
// Dashboard constants and helpers
// ---------------------------------------------------------------------------

const RECENT_ORDERS_LIMIT = 5;
const REVENUE_OVERVIEW_DAYS = 7;

/**
 * Better Auth (Next.js) manages the auth database — see web/src/auth.ts,
 * which opens the same MongoDB connection against this database. Orders and
 * inventory live in the database selected by MONGODB_URI, so customer records
 * are read from the auth database through the same mongoose connection pool
 * (mongoose `useDb` reuses the existing connection — no second connection).
 */
const AUTH_DATABASE_NAME = "PizzaDash";

/** Round monetary values to 2 decimal places to avoid float artifacts. */
function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

/** Returns the last `count` UTC calendar dates including today, ascending. */
function lastUtcDates(count: number): string[] {
  const now = new Date();
  const dates: string[] = [];
  for (let offset = count - 1; offset >= 0; offset--) {
    const day = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - offset)
    );
    dates.push(day.toISOString().slice(0, 10));
  }
  return dates;
}

/** Display reference for an order (orders have no dedicated order number field). */
function formatOrderNumber(orderId: mongoose.Types.ObjectId): string {
  return `PD-${orderId.toString().slice(-6).toUpperCase()}`;
}

/**
 * Batch lookup of Better Auth users (name/email) for the given user IDs.
 * Uses the existing mongoose connection against the auth database.
 * IDs that are missing or unknown are simply absent from the returned map.
 */
async function findAuthCustomersByIds(
  userIds: string[]
): Promise<Map<string, { name: string | null; email: string | null }>> {
  const customers = new Map<string, { name: string | null; email: string | null }>();

  const validObjectIds = userIds
    .filter((id) => mongoose.Types.ObjectId.isValid(id))
    .map((id) => new mongoose.Types.ObjectId(id));
  if (validObjectIds.length === 0) {
    return customers;
  }

  const authConnection = mongoose.connection.useDb(AUTH_DATABASE_NAME, {
    useCache: true,
    noListener: true,
  });
  const authDb = authConnection.db;
  if (!authDb) {
    // Auth database handle not ready — return unknown customers rather than failing.
    return customers;
  }

  const users = await authDb
    .collection("user")
    .find({ _id: { $in: validObjectIds } }, { projection: { name: 1, email: 1 } })
    .toArray();

  for (const user of users) {
    customers.set(String(user._id), {
      name: typeof user.name === "string" ? user.name : null,
      email: typeof user.email === "string" ? user.email : null,
    });
  }
  return customers;
}

/**
 * Stages matching successfully paid orders, excluding orders whose payment
 * record was refunded. Optionally restricted to orders created on/after
 * `windowStart`.
 */
function paidOrderStages(windowStart?: Date): PipelineStage[] {
  const stages: PipelineStage[] = [
    {
      $match: windowStart
        ? {
            paymentStatus: PAYMENT_STATUS.PAID,
            createdAt: { $gte: windowStart },
          }
        : { paymentStatus: PAYMENT_STATUS.PAID },
    },
    {
      $lookup: {
        from: PaymentTransaction.collection.name,
        localField: "_id",
        foreignField: "orderId",
        as: "paymentRecords",
      },
    },
    {
      $match: {
        paymentRecords: {
          $not: { $elemMatch: { paymentStatus: PAYMENT_STATUS.REFUNDED } },
        },
      },
    },
  ];
  return stages;
}

// ---------------------------------------------------------------------------
// Admin services
// ---------------------------------------------------------------------------

/**
 * Get admin dashboard overview.
 * All values are aggregated from the database:
 * - stats: two indexed counts plus one revenue aggregation
 * - recentOrders: latest 5 orders, batch-joined with customers and payments
 * - lowStockItems: delegated to the inventory service (single query)
 * - revenueOverview: paid orders grouped by UTC calendar day, zero-filled
 */
export async function getAdminDashboardService(): Promise<AdminDashboardData> {
  const windowStart = new Date(
    Date.UTC(
      new Date().getUTCFullYear(),
      new Date().getUTCMonth(),
      new Date().getUTCDate() - (REVENUE_OVERVIEW_DAYS - 1)
    )
  );

  const [totalOrders, pendingOrders, revenueResult, recentOrders, lowStock, dailyRevenue] =
    await Promise.all([
      Order.countDocuments(),
      Order.countDocuments({ status: ORDER_STATUS.ORDER_RECEIVED }),
      Order.aggregate<{ _id: null; totalRevenue: number }>([
        ...paidOrderStages(),
        { $group: { _id: null, totalRevenue: { $sum: "$totalAmount" } } },
      ]),
      Order.find().sort({ createdAt: -1 }).limit(RECENT_ORDERS_LIMIT).lean(),
      getLowStockItemsService(),
      Order.aggregate<{ _id: string; revenue: number; paidOrders: number }>([
        ...paidOrderStages(windowStart),
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
            revenue: { $sum: "$totalAmount" },
            paidOrders: { $sum: 1 },
          },
        },
      ]),
    ]);

  // --- Recent orders: batch-join customers (auth DB) and payments (2 queries) ---
  const orderIds = recentOrders.map((order) => order._id);
  const userIds = [...new Set(recentOrders.map((order) => order.userId.toString()))];

  const [customers, payments] = await Promise.all([
    findAuthCustomersByIds(userIds),
    orderIds.length > 0
      ? PaymentTransaction.find({ orderId: { $in: orderIds } })
          .sort({ paymentDate: -1 })
          .lean()
      : Promise.resolve([]),
  ]);

  // Latest payment per order (results are sorted by paymentDate descending).
  const paymentByOrder = new Map<string, (typeof payments)[number]>();
  for (const payment of payments) {
    const key = payment.orderId.toString();
    if (!paymentByOrder.has(key)) {
      paymentByOrder.set(key, payment);
    }
  }

  const recentOrdersDto: AdminRecentOrder[] = recentOrders.map((order) => {
    const customer = customers.get(order.userId.toString());
    const payment = paymentByOrder.get(order._id.toString());
    return {
      id: order._id.toString(),
      orderNumber: formatOrderNumber(order._id),
      customerName: customer?.name ?? null,
      customerEmail: customer?.email ?? null,
      amount: order.totalAmount,
      paymentStatus: order.paymentStatus,
      paymentDate: payment ? payment.paymentDate.toISOString() : null,
      paymentMethod: payment?.paymentMethod?.trim() || null,
      createdAt: order.createdAt.toISOString(),
    };
  });

  // --- Revenue overview: zero-fill the last 7 UTC calendar days ---
  const revenueByDay = new Map(
    dailyRevenue.map((day) => [day._id, day] as const)
  );
  const revenueOverview: AdminRevenueDay[] = lastUtcDates(
    REVENUE_OVERVIEW_DAYS
  ).map((date) => {
    const day = revenueByDay.get(date);
    return {
      date,
      revenue: roundMoney(day?.revenue ?? 0),
      paidOrders: day?.paidOrders ?? 0,
    };
  });

  return {
    stats: {
      totalRevenue: roundMoney(revenueResult[0]?.totalRevenue ?? 0),
      totalOrders,
      pendingOrders,
      lowStockItems: lowStock.length,
    },
    recentOrders: recentOrdersDto,
    lowStockItems: lowStock.map((item) => ({
      id: item.id,
      name: item.name,
      availableQuantity: item.stockQuantity,
      reorderThreshold: item.lowStockThreshold,
      category: item.category,
    })),
    revenueOverview,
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
