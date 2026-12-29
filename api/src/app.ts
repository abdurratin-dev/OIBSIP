import express from 'express';
import cors from 'cors';
import router from './routes/index.js';
import globalErrorHandler from './middlewares/globalErrorHandler.js';
import env from './config/env.js';

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Pizza Dash API is running',
  });
});
// Register all application routes
app.use(env.API_PRIFIX, router);
// Global error handler
app.use(globalErrorHandler);
export default app;