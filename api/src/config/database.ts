/**
 * MongoDB database connection using Mongoose.
 * Establishes a single connection to MongoDB and exports the connection.
 */

import mongoose from "mongoose";
import 'dotenv/config'

let isConnected = false;

/**
 * Connect to MongoDB using Mongoose.
 * Reuses existing connection if already established (hot-reload friendly).
 */
export async function connectDB(): Promise<void> {
  if (isConnected) {
    return;
  }

  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    throw new Error("MONGODB_URI environment variable is not defined");
  }

  try {
    await mongoose.connect(mongoUri, {
      autoIndex: process.env.NODE_ENV === "development",
    });
    isConnected = true;
    console.log("MongoDB connected via Mongoose");
  } catch (error) {
    console.error("MongoDB connection error:", error);
    throw error;
  }
}

/**
 * Disconnect from MongoDB.
 */
export async function disconnectDB(): Promise<void> {
  if (!isConnected) {
    return;
  }
  await mongoose.disconnect();
  isConnected = false;
  console.log("MongoDB disconnected");
}

/**
 * Get the current Mongoose connection instance.
 */
export function getConnection() {
  return mongoose.connection;
}

export default { connectDB, disconnectDB, getConnection };
