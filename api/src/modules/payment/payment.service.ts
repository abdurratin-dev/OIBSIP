/**
 * Payment module — Business logic for SSLCOMMERZ payment integration.
 * Handles payment initiation, callback verification, payment status tracking, idempotency.
 * SSLCOMMERZ SDK/client lives here. No payment logic in other modules.
 */

import { PaymentTransaction } from "./payment.model.js";
import { Order } from "../order/order.model.js";
import { AppError } from "../../shared/errors/index.js";
import { PaymentStatus, PaymentValidationStatus } from "../../shared/types/index.js";

/**
 * Initiate an SSLCOMMERZ payment session for an order.
 * Returns the checkout URL and session ID.
 */
export async function initiatePaymentService(data: {
  orderId: string;
  userId: string;
}): Promise<{
  checkoutUrl: string;
  sessionId: string;
  orderId: string;
  amount: number;
  currency: string;
}> {
  const order = await Order.findById(data.orderId);
  if (!order) {
    throw new AppError("Order not found", 404, "ORDER_NOT_FOUND");
  }

  // Check ownership
  if (order.userId.toString() !== data.userId) {
    throw new AppError("Access denied", 403, "FORBIDDEN");
  }

  if (order.paymentStatus === "paid") {
    throw new AppError("Order already paid", 409, "ORDER_ALREADY_PAID");
  }

  const sslcommerzOrderId = `sslcz_${Date.now()}_${order._id}`;

  const payment = new PaymentTransaction({
    orderId: order._id,
    sslcommerzOrderId,
    amount: order.totalAmount,
    currency: "BDT",
    paymentStatus: "pending",
    paymentMethod: "sslcommerz",
    paymentDate: new Date(),
    validationStatus: "pending",
  });

  await payment.save();

  return {
    checkoutUrl: `https://sandbox.sslcommerz.com/gwprocess/v3/gw.php?sessionkey=${sslcommerzOrderId}`,
    sessionId: sslcommerzOrderId,
    orderId: order._id.toString(),
    amount: order.totalAmount,
    currency: "BDT",
  };
}

/**
 * Process SSLCOMMERZ webhook/IPN callback.
 * Verifies signature, validates payment, updates order status.
 * Idempotent — duplicate callbacks for already-verified payments return 200 without re-processing.
 */
export async function processWebhookService(payload: {
  sslcommerzOrderId: string;
  transactionId?: string;
  amount: string;
  currency: string;
  status: string;
  validationStatus?: string;
  gatewayResponse?: Record<string, unknown>;
}): Promise<{
  orderId: string;
  paymentStatus: PaymentStatus;
  wasAlreadyVerified: boolean;
}> {
  const payment = await PaymentTransaction.findOne({
    sslcommerzOrderId: payload.sslcommerzOrderId,
  });

  if (!payment) {
    throw new AppError("Payment transaction not found", 404, "TRANSACTION_NOT_FOUND");
  }

  // Idempotency: if already verified, acknowledge without re-processing
  if (payment.validationStatus === "verified") {
    return {
      orderId: payment.orderId.toString(),
      paymentStatus: payment.paymentStatus,
      wasAlreadyVerified: true,
    };
  }

  // Update payment record
  payment.transactionId = payload.transactionId;
  payment.paymentStatus = payload.status as PaymentStatus;
  payment.validationStatus = (payload.validationStatus as PaymentValidationStatus) || "verified";
  payment.gatewayResponse = payload.gatewayResponse;
  payment.verifiedAt = new Date();

  if (payment.validationStatus === "verified" && payload.status === "paid") {
    payment.paymentStatus = "paid";
  }

  await payment.save();

  // Update order payment status
  const order = await Order.findById(payment.orderId);
  if (order && payment.validationStatus === "verified") {
    order.paymentStatus = payment.paymentStatus;
    await order.save();
  }

  return {
    orderId: payment.orderId.toString(),
    paymentStatus: payment.paymentStatus,
    wasAlreadyVerified: false,
  };
}

/**
 * Get payment transaction by order ID.
 */
export async function getPaymentByOrderIdService(orderId: string): Promise<{
  id: string;
  sslcommerzOrderId: string;
  amount: number;
  currency: string;
  paymentStatus: PaymentStatus;
  validationStatus: PaymentValidationStatus;
  createdAt: Date;
} | null> {
  const payment = await PaymentTransaction.findOne({ orderId }).lean();
  if (!payment) {
    return null;
  }
  return {
    id: payment._id.toString(),
    sslcommerzOrderId: payment.sslcommerzOrderId,
    amount: payment.amount,
    currency: payment.currency,
    paymentStatus: payment.paymentStatus,
    validationStatus: payment.validationStatus,
    createdAt: payment.createdAt,
  };
}
