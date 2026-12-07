/**
 * Application-wide constants.
 * Categories, statuses, roles, and other fixed values used across modules.
 */

export const ROLES = {
  USER: "USER",
  ADMIN: "ADMIN",
} as const;

export const ORDER_STATUS = {
  ORDER_RECEIVED: "Order Received",
  IN_KITCHEN: "In Kitchen",
  SENT_TO_DELIVERY: "Sent to Delivery",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
} as const;

export const PAYMENT_STATUS = {
  PENDING: "pending",
  PAID: "paid",
  FAILED: "failed",
  REFUNDED: "refunded",
} as const;

export const INVENTORY_CATEGORIES = {
  PIZZA_BASE: "pizza_base",
  SAUCE: "sauce",
  CHEESE: "cheese",
  VEGETABLE: "vegetable",
} as const;

export const API_PREFIX = "/api/v1";
