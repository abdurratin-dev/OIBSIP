/**
 * Notification module — Email template definitions.
 * Templates for order confirmation, payment confirmation, and low-stock alerts.
 * Used internally by other modules via notification.service.
 * Better Auth handles its own verification and reset emails.
 */

import type { InventoryItem } from "../inventory/inventory.model.js";

/**
 * Order confirmation email template.
 */
export function orderConfirmationTemplate(data: {
  customerName: string;
  orderNumber: string;
  totalAmount: number;
  orderDate: string;
}): { subject: string; html: string; text: string } {
  return {
    subject: `Order Confirmation - #${data.orderNumber}`,
    html: `
      <h2>Order Confirmed</h2>
      <p>Dear ${data.customerName},</p>
      <p>Your order <strong>#${data.orderNumber}</strong> has been received.</p>
      <p>Total: <strong>$${data.totalAmount.toFixed(2)}</strong></p>
      <p>Order Date: ${data.orderDate}</p>
      <p>Thank you for your order!</p>
    `,
    text: `
      Order Confirmed
      Dear ${data.customerName},
      Your order #${data.orderNumber} has been received.
      Total: $${data.totalAmount.toFixed(2)}
      Order Date: ${data.orderDate}
      Thank you for your order!
    `,
  };
}

/**
 * Payment confirmation email template.
 */
export function paymentConfirmationTemplate(data: {
  customerName: string;
  orderNumber: string;
  amount: number;
  transactionId: string;
}): { subject: string; html: string; text: string } {
  return {
    subject: `Payment Confirmed - #${data.orderNumber}`,
    html: `
      <h2>Payment Confirmed</h2>
      <p>Dear ${data.customerName},</p>
      <p>Your payment for order <strong>#${data.orderNumber}</strong> has been confirmed.</p>
      <p>Amount: <strong>$${data.amount.toFixed(2)}</strong></p>
      <p>Transaction ID: ${data.transactionId}</p>
    `,
    text: `
      Payment Confirmed
      Dear ${data.customerName},
      Your payment for order #${data.orderNumber} has been confirmed.
      Amount: $${data.amount.toFixed(2)}
      Transaction ID: ${data.transactionId}
    `,
  };
}

/**
 * Low-stock alert email template.
 */
export function lowStockAlertTemplate(data: {
  adminName: string;
  items: Array<{
    name: string;
    category: string;
    stockQuantity: number;
    lowStockThreshold: number;
  }>;
}): { subject: string; html: string; text: string } {
  const itemsList = data.items
    .map(
      (item) => `- ${item.name} (${item.category}): ${item.stockQuantity} / threshold ${item.lowStockThreshold}`
    )
    .join("\n");

  return {
    subject: "Low Stock Alert - Inventory Replenishment Needed",
    html: `
      <h2>Low Stock Alert</h2>
      <p>Dear ${data.adminName},</p>
      <p>The following inventory items are at or below their low-stock threshold:</p>
      <ul>
        ${data.items
          .map(
            (item) => `<li>${item.name} (${item.category}): ${item.stockQuantity} / threshold ${item.lowStockThreshold}</li>`
          )
          .join("")}
      </ul>
      <p>Please replenish stock as needed.</p>
    `,
    text: `
      Low Stock Alert
      Dear ${data.adminName},
      The following inventory items are at or below their low-stock threshold:
      ${itemsList}
      Please replenish stock as needed.
    `,
  };
}
