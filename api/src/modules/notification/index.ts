/**
 * Notification module — Email notifications via Nodemailer.
 * Used internally for order confirmation, payment confirmation, and low-stock alerts.
 * Better Auth handles its own verification and reset emails.
 */

export {
  sendOrderConfirmationEmail,
  sendPaymentConfirmationEmail,
  sendLowStockAlertEmail,
} from "./notification.service.js";
export {
  orderConfirmationTemplate,
  paymentConfirmationTemplate,
  lowStockAlertTemplate,
} from "./notification.template.js";
