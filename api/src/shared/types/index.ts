/**
 * Shared TypeScript types and interfaces used across modules.
 * Central type definitions to avoid duplication.
 */

export type Role = "USER" | "ADMIN";

export type OrderStatus =
  | "Order Received"
  | "In Kitchen"
  | "Sent to Delivery";

export type PaymentStatus = "pending" | "paid" | "failed";

export type PaymentValidationStatus = "pending" | "verified" | "rejected";

export type InventoryCategory = "pizza_base" | "sauce" | "cheese" | "vegetable";

export type EmailLogType = "verification" | "reset" | "low_stock";

export type EmailLogStatus = "sent" | "failed";

export type CronJobStatus = "success" | "failed";

export interface PaginationParams {
  page?: number;
  limit?: number;
  sort?: string;
  order?: "asc" | "desc";
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export interface AuthenticatedRequest {
  userId: string;
  role: Role;
  email: string;
}
