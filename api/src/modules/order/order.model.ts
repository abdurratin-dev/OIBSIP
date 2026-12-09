/**
 * Order module — Mongoose models for orders, order items, order vegetables, and order status audit.
 * References Better Auth users (user_id) and inventory items (base_id, sauce_id, cheese_id, vegetable_id).
 */

import mongoose, { Schema, Document, Model } from "mongoose";
import { OrderStatus, PaymentStatus } from "../../shared/types/index.js";

// ---------------------------------------------------------------------------
// Order Item Model
// ---------------------------------------------------------------------------

export interface OrderItemDoc extends Document {
  orderId: mongoose.Types.ObjectId;
  baseId: mongoose.Types.ObjectId;
  sauceId: mongoose.Types.ObjectId;
  cheeseId: mongoose.Types.ObjectId;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  createdAt: Date;
  updatedAt: Date;
}

const OrderItemSchema = new Schema<OrderItemDoc>(
  {
    orderId: { type: Schema.Types.ObjectId, ref: "Order", required: true },
    baseId: {
      type: Schema.Types.ObjectId,
      ref: "InventoryItem",
      required: true,
    },
    sauceId: {
      type: Schema.Types.ObjectId,
      ref: "InventoryItem",
      required: true,
    },
    cheeseId: {
      type: Schema.Types.ObjectId,
      ref: "InventoryItem",
      required: true,
    },
    quantity: { type: Number, required: true, default: 1, min: 1 },
    unitPrice: { type: Number, required: true, min: 0 },
    totalPrice: { type: Number, required: true, min: 0 },
  },
  { timestamps: { createdAt: true, updatedAt: true } }
);

OrderItemSchema.index({ orderId: 1 });
OrderItemSchema.index({ baseId: 1 });
OrderItemSchema.index({ sauceId: 1 });
OrderItemSchema.index({ cheeseId: 1 });

export const OrderItem: Model<OrderItemDoc> =
  mongoose.models.OrderItem ||
  mongoose.model<OrderItemDoc>("OrderItem", OrderItemSchema);

// ---------------------------------------------------------------------------
// Order Vegetable Model (junction)
// ---------------------------------------------------------------------------

export interface OrderVegetableDoc extends Document {
  orderItemId: mongoose.Types.ObjectId;
  vegetableId: mongoose.Types.ObjectId;
}

const OrderVegetableSchema = new Schema<OrderVegetableDoc>(
  {
    orderItemId: {
      type: Schema.Types.ObjectId,
      ref: "OrderItem",
      required: true,
    },
    vegetableId: {
      type: Schema.Types.ObjectId,
      ref: "InventoryItem",
      required: true,
    },
  },
  { timestamps: { createdAt: true, updatedAt: true } }
);

OrderVegetableSchema.index({ orderItemId: 1 });
OrderVegetableSchema.index({ vegetableId: 1 });
OrderVegetableSchema.index(
  { orderItemId: 1, vegetableId: 1 },
  { unique: true }
);

export const OrderVegetable: Model<OrderVegetableDoc> =
  mongoose.models.OrderVegetable ||
  mongoose.model<OrderVegetableDoc>("OrderVegetable", OrderVegetableSchema);

// ---------------------------------------------------------------------------
// Order Status Audit Model
// ---------------------------------------------------------------------------

export interface OrderStatusAuditDoc extends Document {
  orderId: mongoose.Types.ObjectId;
  fromStatus?: OrderStatus;
  toStatus: OrderStatus;
  changedBy: mongoose.Types.ObjectId;
  changedAt: Date;
}

const OrderStatusAuditSchema = new Schema<OrderStatusAuditDoc>(
  {
    orderId: { type: Schema.Types.ObjectId, ref: "Order", required: true },
    fromStatus: { type: String },
    toStatus: {
      type: String,
      enum: ["Order Received", "In Kitchen", "Sent to Delivery"],
      required: true,
    },
    changedBy: {
      type: Schema.Types.ObjectId,
      ref: "BetterAuthUser",
      required: true,
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

OrderStatusAuditSchema.index({ orderId: 1 });
OrderStatusAuditSchema.index({ changedAt: 1 });

export const OrderStatusAudit: Model<OrderStatusAuditDoc> =
  mongoose.models.OrderStatusAudit ||
  mongoose.model<OrderStatusAuditDoc>("OrderStatusAudit", OrderStatusAuditSchema);

// ---------------------------------------------------------------------------
// Order Model
// ---------------------------------------------------------------------------

export interface OrderDoc extends Document {
  userId: mongoose.Types.ObjectId;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  totalAmount: number;
  quantity: number;
  deliveryAddress?: {
    street: string;
    city: string;
    postalCode: string;
    phone: string;
  };
  sslcommerzOrderId?: string;
  createdAt: Date;
  updatedAt: Date;
}

const OrderSchema = new Schema<OrderDoc>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "BetterAuthUser",
      required: true,
    },
    status: {
      type: String,
      enum: ["Order Received", "In Kitchen", "Sent to Delivery"],
      default: "Order Received",
      required: true,
    },
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed"],
      default: "pending",
      required: true,
    },
    totalAmount: { type: Number, required: true, default: 0, min: 0 },
    quantity: { type: Number, required: true, default: 1, min: 1 },
    deliveryAddress: {
      street: String,
      city: String,
      postalCode: String,
      phone: String,
    },
    sslcommerzOrderId: { type: String, trim: true, sparse: true, unique: true },
  },
  { timestamps: { createdAt: true, updatedAt: true } }
);

OrderSchema.index({ userId: 1 });
OrderSchema.index({ status: 1 });
OrderSchema.index({ paymentStatus: 1 });
OrderSchema.index({ createdAt: 1 });
OrderSchema.index({ sslcommerzOrderId: 1 }, { sparse: true, unique: true });

export const Order: Model<OrderDoc> =
  mongoose.models.Order || mongoose.model<OrderDoc>("Order", OrderSchema);

export default Order;
