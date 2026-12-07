/**
 * Server entry point.
 * Loads environment configuration, starts the HTTP server,
 * and handles startup errors.
 * MongoDB and Socket.IO integration will be added in later steps.
 */

import app from "./app.js";
import { config } from "./config/index.js";

const server = app.listen(config.port, config.host, () => {
  console.log(
    `Pizza Delivery API server running on ${config.host}:${config.port} (${config.nodeEnv})`
  );
});

// Handle unhandled promise rejections
process.on("unhandledRejection", (reason: unknown) => {
  console.error("Unhandled Rejection at:", reason);
  server.close(() => process.exit(1));
});

// Handle uncaught exceptions
process.on("uncaughtException", (err: Error) => {
  console.error("Uncaught Exception:", err);
  server.close(() => process.exit(1));
});

export default server;
