/**
 * Notification module — Email dispatch service via Nodemailer.
 * Used internally by other modules for order confirmation, payment confirmation,
 * and low-stock alert emails.
 * Better Auth handles its own verification and reset emails.
 */

import { getMailTransporter } from "../../config/mail.js";
import { AppError } from "../../shared/errors/index.js";
import {
  orderConfirmationTemplate,
  paymentConfirmationTemplate,
  lowStockAlertTemplate,
} from "./notification.template.js";

/**
 * Send an order confirmation email.
 */
export async function sendOrderConfirmationEmail(data: {
  to: string;
  customerName: string;
  orderNumber: string;
  totalAmount: number;
  orderDate: string;
}): Promise<void> {
  try {
    const transport = getMailTransporter();
    const { subject, html, text } = orderConfirmationTemplate(data);
    await transport.sendMail({
      from: process.env.SMTP_FROM || "noreply@pizzadelivery.com",
      to: data.to,
      subject,
      text,
      html,
    });
  } catch (error) {
    throw new AppError(
      `Failed to send order confirmation email: ${error instanceof Error ? error.message : String(error)}`,
      500,
      "EMAIL_SEND_FAILED"
    );
  }
}

/**
 * Send a payment confirmation email.
 */
export async function sendPaymentConfirmationEmail(data: {
  to: string;
  customerName: string;
  orderNumber: string;
  amount: number;
  transactionId: string;
}): Promise<void> {
  try {
    const transport = getMailTransporter();
    const { subject, html, text } = paymentConfirmationTemplate(data);
    await transport.sendMail({
      from: process.env.SMTP_FROM || "noreply@pizzadelivery.com",
      to: data.to,
      subject,
      text,
      html,
    });
  } catch (error) {
    throw new AppError(
      `Failed to send payment confirmation email: ${error instanceof Error ? error.message : String(error)}`,
      500,
      "EMAIL_SEND_FAILED"
    );
  }
}

/**
 * Send a low-stock alert email to admins.
 */
export async function sendLowStockAlertEmail(data: {
  to: string;
  adminName: string;
  items: Array<{
    name: string;
    category: string;
    stockQuantity: number;
    lowStockThreshold: number;
  }>;
}): Promise<void> {
  try {
    const transport = getMailTransporter();
    const { subject, html, text } = lowStockAlertTemplate(data);
    await transport.sendMail({
      from: process.env.SMTP_FROM || "noreply@pizzadelivery.com",
      to: data.to,
      subject,
      text,
      html,
    });
  } catch (error) {
    throw new AppError(
      `Failed to send low-stock alert email: ${error instanceof Error ? error.message : String(error)}`,
      500,
      "EMAIL_SEND_FAILED"
    );
  }
}
