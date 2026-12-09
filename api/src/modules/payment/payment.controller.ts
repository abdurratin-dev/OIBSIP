/**
 * Payment module — HTTP controller for payment endpoints.
 * Handles payment initiation and SSLCOMMERZ webhook/IPN callbacks.
 * Webhook endpoints are public (authenticated via SSLCOMMERZ signature, not JWT).
 */

import { Request, Response, NextFunction } from "express";
import {
  initiatePaymentService,
  processWebhookService,
  getPaymentByOrderIdService,
} from "./payment.service.js";
import { AuthenticatedRequest } from "../../shared/types/index.js";

const asString = (val: string | string[] | undefined): string =>
  Array.isArray(val) ? val[0] : val || "";

/**
 * POST /api/payments/initiate — Initiate SSLCOMMERZ payment session (USER only).
 */
export async function initiatePaymentController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authReq = req as unknown as AuthenticatedRequest;
    const result = await initiatePaymentService({
      orderId: req.body.orderId,
      userId: authReq.userId,
    });
    res.json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/payments/webhook — SSLCOMMERZ callback (Public, signature-verified).
 * No JWT required — authenticated via SSLCOMMERZ signature.
 */
export async function webhookController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await processWebhookService(req.body);
    res.json({
      success: true,
      message: "Payment webhook processed",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * POST /api/payments/ipn — SSLCOMMERZ Instant Payment Notification (Public, signature-verified).
 */
export async function ipnController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await processWebhookService(req.body);
    res.json({
      success: true,
      message: "Payment IPN processed",
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/payments/:orderId — Get payment status for an order (USER + ownership).
 */
export async function getPaymentController(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authReq = req as unknown as AuthenticatedRequest;
    const payment = await getPaymentByOrderIdService(asString(req.params.orderId));
    if (!payment) {
      res.status(404).json({
        success: false,
        error: { code: "NOT_FOUND", message: "Payment not found" },
      });
      return;
    }
    res.json({
      success: true,
      data: payment,
    });
  } catch (error) {
    next(error);
  }
}
