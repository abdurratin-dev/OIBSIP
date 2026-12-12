import dotenv from "dotenv";

dotenv.config();

export const config = {
  port: parseInt(process.env.PORT || "5000", 10),
  nodeEnv: process.env.NODE_ENV || "development",
  host: process.env.HOST || "localhost",
  mongodbUri: process.env.MONGODB_URI || "",
  clientUrl: process.env.CLIENT_URL || "http://localhost:3000",
  betterAuthUrl: process.env.BETTER_AUTH_URL || "http://localhost:3000",
  betterAuthSecret: process.env.BETTER_AUTH_SECRET || "",
  MONGODB_URI: process.env.MONGODB_URI as string,
  storeId : process.env.STORE_ID,
  storePass : process.env.STORE_PASS,
  geminiApi : process.env.GEMINI_API_KEY
} as const;
