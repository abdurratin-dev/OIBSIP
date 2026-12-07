/**
 * Express application setup.
 * Initializes Express, configures middleware, registers routes,
 * and sets up error handling.
 */

import express from "express";
import cors from "cors";
import { config } from "./config/index.js";
import apiRouter from "./routes/index.js";
import { notFoundMiddleware } from "./middlewares/not-found.middleware.js";
import { errorMiddleware } from "./middlewares/error.middleware.js";
import { API_PREFIX } from "./shared/constants/constants.js";

const app = express();

// JSON parsing middleware
app.use(express.json());

// URL-encoded parsing middleware
app.use(express.urlencoded({ extended: true }));

// CORS configuration
app.use(
  cors({
    origin: config.clientUrl,
    credentials: true,
  })
);

// Register API routes
app.use(API_PREFIX, apiRouter);

// Not-found middleware (404)
app.use(notFoundMiddleware);

// Centralized error middleware
app.use(errorMiddleware);

export default app;
