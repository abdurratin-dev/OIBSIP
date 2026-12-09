/**
 * Payment module — Mongoose model for payment transactions.
 * Stores SSLCOMMERZ payment records with idempotency protection.
 */

import mongoose, { Schema, Document, Model } from "mongoose";
import { PaymentStatus, PaymentValidationStatus } from "../../shared/types/index.js";

export interface PaymentTransactionDoc extends Document {
  orderId: mongoose.Types.ObjectId;
  sslcommerzOrderId: string;
  transactionId?: string;
  amount: number;
  currency: string;
  paymentStatus: PaymentStatus;
  paymentMethod: string;
  sslcommerzReference?: string;
  gatewayResponse?: Record<string, unknown>;
  validationStatus: PaymentValidationStatus;
  verifiedAt?: Date;
  paymentDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

const PaymentTransactionSchema = new Schema<PaymentTransactionDoc>(
  {
    orderId: { type: Schema.Types.ObjectId, ref: "Order", required: true },
    sslcommerzOrderId: { type: String, required: true, trim: true, unique: true },
    transactionId: { type: String, trim: true },
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, required: true, trim: true, minLength: 3, maxLength: 3 },
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed", "refunded"],
      default: "pending",
      required: true,
    },
    paymentMethod: { type: String, trim: true },
    sslcommerzReference: { type: String, trim: true },
    gatewayResponse: { type: Schema.Types.Mixed },
    validationStatus: {
      type: String,
      enum: ["pending", "verified", "rejected"],
      default: "pending",
      required: true,
    },
    verifiedAt: { type: Date },
    paymentDate: { type: Date, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: true } }
);

PaymentTransactionSchema.index({ orderId: 1 });
PaymentTransactionSchema.index({ sslcommerzOrderId: 1 }, { unique: true });
PaymentTransactionSchema.index({ transactionId: 1 });
PaymentTransactionSchema.index({ paymentStatus: 1 });
PaymentTransactionSchema.index({ validationStatus: 1 });

export const PaymentTransaction: Model<PaymentTransactionDoc> =
  mongoose.models.PaymentTransaction ||
  mongoose.model<PaymentTransactionDoc>(
    "PaymentTransaction",
    PaymentTransactionSchema
  );

export default PaymentTransaction;
