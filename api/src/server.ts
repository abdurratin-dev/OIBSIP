/**
 * Server entry point.
 * Loads environment configuration, starts the HTTP server,
 * and handles startup errors.
 * MongoDB and Socket.IO integration will be added in later steps.
 */

import app from "./app.js";
import { connectDB } from "./config/database.ts";
import { config } from "./config/index.ts";

const startServer = async (): Promise<void> => {
  try {
    await connectDB();
    app.listen(config.port, () => {
      console.log(`Server running on port ${config.port}`);
    });
  } catch (error) {
    console.error('Application startup failed:', error);
    process.exit(1);
  }
};
startServer();
