/**
 * Order module — Business logic for order creation, status transitions, history.
 * Calls inventory service for stock deduction (does not deduct stock directly).
 * References inventory items by ID.
 */

import mongoose from "mongoose";
import {
  Order,
  OrderItem,
  OrderVegetable,
  OrderStatusAudit,
} from "./order.model.js";
import { AppError } from "../../shared/errors/index.js";
import { OrderStatus, PaymentStatus } from "../../shared/types/index.js";

/**
 * Create a new order with status "Order Received" and payment status "pending".
 * Does NOT deduct stock — stock deduction happens after payment verification.
 */
export async function createOrderService(data: {
  userId: string;
  items: Array<{
    baseId: string;
    sauceId: string;
    cheeseId: string;
    quantity: number;
    vegetableIds?: string[];
  }>;
  deliveryAddress?: {
    street: string;
    city: string;
    postalCode: string;
    phone: string;
  };
}): Promise<{
  id: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  totalAmount: number;
  createdAt: Date;
}> {
  const session = await mongoose.startSession();

  try {
    const result = await session.withTransaction(async () => {
      let totalAmount = 0;

      for (const item of data.items) {
        const unitPrice = 0; // Placeholder - would fetch from inventory
        totalAmount += unitPrice * item.quantity;
      }

      const order = new Order({
        userId: data.userId,
        status: "Order Received",
        paymentStatus: "pending",
        totalAmount,
        quantity: data.items.length,
        deliveryAddress: data.deliveryAddress,
      });

      const savedOrder = await order.save({ session });

      for (const itemData of data.items) {
        const unitPrice = 0;
        const totalPrice = unitPrice * itemData.quantity;

        const orderItem = new OrderItem({
          orderId: savedOrder._id,
          baseId: itemData.baseId,
          sauceId: itemData.sauceId,
          cheeseId: itemData.cheeseId,
          quantity: itemData.quantity,
          unitPrice,
          totalPrice,
        });
        await orderItem.save({ session });

        if (itemData.vegetableIds) {
          for (const vegId of itemData.vegetableIds) {
            const orderVeg = new OrderVegetable({
              orderItemId: orderItem._id,
              vegetableId: vegId,
            });
            await orderVeg.save({ session });
          }
        }
      }

      const audit = new OrderStatusAudit({
        orderId: savedOrder._id,
        fromStatus: undefined,
        toStatus: "Order Received",
        changedBy: data.userId,
      });
      await audit.save({ session });

      return {
        id: savedOrder._id.toString(),
        status: savedOrder.status,
        paymentStatus: savedOrder.paymentStatus,
        totalAmount: savedOrder.totalAmount,
        createdAt: savedOrder.createdAt,
      };
    });

    return result;
  } finally {
    session.endSession();
  }
}

/**
 * Get order by ID with items and vegetables.
 */
export async function getOrderByIdService(orderId: string): Promise<{
  id: string;
  userId: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  totalAmount: number;
  items: Array<{
    id: string;
    baseId: string;
    sauceId: string;
    cheeseId: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
    vegetables: Array<{ id: string; name: string }>;
  }>;
  createdAt: Date;
  updatedAt: Date;
} | null> {
  const order = await Order.findById(orderId).lean();
  if (!order) {
    return null;
  }

  const items = await OrderItem.find({ orderId }).lean();
  const itemsWithVeg = await Promise.all(
    items.map(async (item) => {
      const vegetables = await OrderVegetable.find({
        orderItemId: item._id,
      }).lean();
      return {
        id: item._id.toString(),
        baseId: item.baseId.toString(),
        sauceId: item.sauceId.toString(),
        cheeseId: item.cheeseId.toString(),
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        totalPrice: item.totalPrice,
        vegetables: vegetables.map((v) => ({
          id: v.vegetableId.toString(),
          name: "",
        })),
      };
    })
  );

  return {
    id: order._id.toString(),
    userId: order.userId.toString(),
    status: order.status,
    paymentStatus: order.paymentStatus,
    totalAmount: order.totalAmount,
    items: itemsWithVeg,
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
  };
}

/**
 * List orders for a user (ownership filtered).
 */
export async function listOrdersForUserService(userId: string): Promise<Array<{
  id: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  totalAmount: number;
  createdAt: Date;
}>> {
  const orders = await Order.find({ userId })
    .sort({ createdAt: -1 })
    .lean();
  return orders.map((o) => ({
    id: o._id.toString(),
    status: o.status,
    paymentStatus: o.paymentStatus,
    totalAmount: o.totalAmount,
    createdAt: o.createdAt,
  }));
}

/**
 * List all orders (admin only).
 */
export async function listAllOrdersService(): Promise<Array<{
  id: string;
  userId: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  totalAmount: number;
  createdAt: Date;
}>> {
  const orders = await Order.find().sort({ createdAt: -1 }).lean();
  return orders.map((o) => ({
    id: o._id.toString(),
    userId: o.userId.toString(),
    status: o.status,
    paymentStatus: o.paymentStatus,
    totalAmount: o.totalAmount,
    createdAt: o.createdAt,
  }));
}

/**
 * Update order status (admin only). Forward-only transitions.
 * Records audit trail before persisting.
 */
export async function updateOrderStatusService(
  orderId: string,
  toStatus: OrderStatus,
  changedBy: string
): Promise<{
  id: string;
  fromStatus: OrderStatus | undefined;
  toStatus: OrderStatus;
}> {
  const order = await Order.findById(orderId);
  if (!order) {
    throw new AppError("Order not found", 404, "ORDER_NOT_FOUND");
  }

  const fromStatus = order.status;

  const validTransitions: Record<OrderStatus, OrderStatus[]> = {
    "Order Received": ["In Kitchen"],
    "In Kitchen": ["Sent to Delivery"],
    "Sent to Delivery": [],
  };

  if (!validTransitions[fromStatus].includes(toStatus)) {
    throw new AppError(
      `Invalid status transition from "${fromStatus}" to "${toStatus}"`,
      400,
      "INVALID_STATUS_TRANSITION"
    );
  }

  order.status = toStatus;
  await order.save();

  const audit = new OrderStatusAudit({
    orderId: order._id,
    fromStatus,
    toStatus,
    changedBy,
  });
  await audit.save();

  return {
    id: order._id.toString(),
    fromStatus,
    toStatus: order.status,
  };
}
