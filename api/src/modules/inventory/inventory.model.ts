/**
 * Inventory module — Mongoose model for inventory items.
 * Tracks stock for pizza bases, sauces, cheeses, and vegetables.
 * Owns all inventory stock logic including deduction and thresholds.
 */

import mongoose, { Schema, Document, Model } from "mongoose";
import { InventoryCategory } from "../../shared/types/index.js";

export interface InventoryItemDoc extends Document {
  name: string;
  category: InventoryCategory;
  stockQuantity: number;
  unitPrice: number;
  lowStockThreshold: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const InventoryItemSchema = new Schema<InventoryItemDoc>(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      maxLength: 100,
    },
    category: {
      type: String,
      enum: ["pizza_base", "sauce", "cheese", "vegetable"],
      required: true,
    },
    stockQuantity: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    unitPrice: { type: Number, required: true, default: 0, min: 0 },
    lowStockThreshold: {
      type: Number,
      required: true,
      default: 5,
      min: 0,
    },
    isActive: { type: Boolean, default: true, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: true } }
);

InventoryItemSchema.index({ name: 1 }, { unique: true });
InventoryItemSchema.index({ category: 1 });
InventoryItemSchema.index({ stockQuantity: 1 });
InventoryItemSchema.index({ lowStockThreshold: 1 });
InventoryItemSchema.index({ isActive: 1 });

export const InventoryItem: Model<InventoryItemDoc> =
  mongoose.models.InventoryItem ||
  mongoose.model<InventoryItemDoc>("InventoryItem", InventoryItemSchema);

export default InventoryItem;
