/**
 * User module — Mongoose model for user profile data.
 * References Better Auth user._id. Does NOT store passwords or auth credentials.
 * Better Auth manages authentication (users, sessions, verifications, accounts collections).
 */

import mongoose, { Schema, Document, Model } from "mongoose";
import { Role } from "../../shared/types/index.js";

export interface UserProfileDoc extends Document {
  betterAuthUserId: mongoose.Types.ObjectId;
  email: string;
  name?: string;
  role: Role;
  isVerified: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const UserProfileSchema = new Schema<UserProfileDoc>(
  {
    betterAuthUserId: {
      type: Schema.Types.ObjectId,
      ref: "BetterAuthUser",
      required: true,
      unique: true,
    },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    name: { type: String, trim: true },
    role: { type: String, enum: ["USER", "ADMIN"], default: "USER", required: true },
    isVerified: { type: Boolean, default: false, required: true },
    isActive: { type: Boolean, default: true, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: true } }
);

UserProfileSchema.index({ betterAuthUserId: 1 }, { unique: true });
UserProfileSchema.index({ email: 1 }, { unique: true });

export const UserProfile: Model<UserProfileDoc> =
  mongoose.models.UserProfile ||
  mongoose.model<UserProfileDoc>("UserProfile", UserProfileSchema);

export default UserProfile;
