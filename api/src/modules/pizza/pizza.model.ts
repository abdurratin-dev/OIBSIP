/**
 * Pizza module — Mongoose model for pizza varieties.
 * References inventory items for ingredients but does not manage stock levels.
 * Stock levels live in the inventory module.
 */

import mongoose, { Schema, Document, Model } from "mongoose";

export interface PizzaVarietyDoc extends Document {
  name: string;
  description?: string;
  userId : string
  category : string
  price: number;
  isAvailable: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const PizzaVarietySchema = new Schema<PizzaVarietyDoc>(
  {
    name: { type: String, required: true, unique: true, trim: true, maxLength: 100 },
    description: { type: String, trim: true, maxLength: 500 },
    userId : {type : String, required : true},
    category : {type : String, required : true,},
    price: { type: Number, required: true, min: 0 },
    isAvailable: { type: Boolean, default: true, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: true } }
);

PizzaVarietySchema.index({ name: 1 }, { unique: true });
PizzaVarietySchema.index({ isAvailable: 1 });

export const PizzaVariety: Model<PizzaVarietyDoc> =
  mongoose.models.PizzaVariety ||
  mongoose.model<PizzaVarietyDoc>("PizzaVariety", PizzaVarietySchema);

export default PizzaVariety;
