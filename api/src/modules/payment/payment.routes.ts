/**
 * Payment module — Route definitions for payment endpoints.
 * Initiation requires JWT (USER only).
 * Webhook/IPN are public (authenticated via SSLCOMMERZ signature, not JWT).
 */

import { Router } from "express";
import { authMiddleware } from "../../middlewares/auth.middleware.js";
import {
  initiatePaymentController,
  webhookController,
  ipnController,
  getPaymentController,
} from "./payment.controller.js";

const router = Router();

/**
 * POST /api/payments/initiate — Initiate SSLCOMMERZ payment session (USER only).
 */
router.post("/initiate", authMiddleware, initiatePaymentController);

/**
 * POST /api/payments/webhook — Receive SSLCOMMERZ callback (Public, signature-verified).
 * No JWT required.
 */
router.post("/webhook", webhookController);

/**
 * POST /api/payments/ipn — Receive SSLCOMMERZ IPN (Public, signature-verified).
 * No JWT required.
 */
router.post("/ipn", ipnController);

/**
 * GET /api/payments/:orderId — Get payment status for an order (USER + ownership).
 */
router.get("/:orderId", authMiddleware, getPaymentController);

export default router;
