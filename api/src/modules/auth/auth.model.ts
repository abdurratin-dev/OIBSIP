/**
 * Auth module — Mongoose models for application-managed auth-related data.
 * Better Auth manages the `users`, `sessions`, `verifications`, and `accounts`
 * collections internally. This module defines any application-level auth data
 * that extends Better Auth (e.g., user profile extensions linked via user._id).
 */

import mongoose, { Schema, Document, Model } from "mongoose";
import { Role } from "../../shared/types/index.js";

export interface AuthUserDoc extends Document {
  betterAuthUserId: mongoose.Types.ObjectId;
  email: string;
  role: Role;
  isVerified: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const AuthUserSchema = new Schema<AuthUserDoc>(
  {
    betterAuthUserId: {
      type: Schema.Types.ObjectId,
      ref: "BetterAuthUser",
      required: true,
      unique: true,
    },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    role: { type: String, enum: ["USER", "ADMIN"], default: "USER", required: true },
    isVerified: { type: Boolean, default: false, required: true },
    isActive: { type: Boolean, default: true, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: true } }
);

AuthUserSchema.index({ betterAuthUserId: 1 }, { unique: true });
AuthUserSchema.index({ email: 1 }, { unique: true });

export const AuthUser: Model<AuthUserDoc> =
  mongoose.models.AuthUser || mongoose.model<AuthUserDoc>("AuthUser", AuthUserSchema);

export default AuthUser;
