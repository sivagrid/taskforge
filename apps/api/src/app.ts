import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import mongoSanitize from 'express-mongo-sanitize';
import cookieParser from 'cookie-parser';

import { authRoutes }         from './modules/auth/auth.routes';
import { projectRoutes }      from './modules/projects/project.routes';
import { taskRoutes }         from './modules/tasks/task.routes';
import { analyticsRoutes }    from './modules/analytics/analytics.routes';
import { notificationRoutes } from './modules/notifications/notifications.routes';
import { errorHandler }       from './middleware/error-handler';

export function createApp() {
  const app = express();

  // Security middleware
  app.use(helmet());
  app.use(cors({
    origin:      process.env.ALLOWED_ORIGIN ?? 'http://localhost:4200',
    credentials: true,
  }));
  app.use(mongoSanitize()); // prevent NoSQL injection
  app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 100 }));
  app.use(cookieParser());
  app.use(express.json({ limit: '10kb' })); // body size limit

  // Routes
  app.use('/api/auth',          authRoutes);
  app.use('/api/projects',      projectRoutes);
  app.use('/api/tasks',         taskRoutes);
  app.use('/api/analytics',     analyticsRoutes);
  app.use('/api/notifications', notificationRoutes);
  app.use('/api/health', (_req, res) => res.json({ status: 'ok', ts: new Date() }));

  // Global error handler — must be last
  app.use(errorHandler);

  return app;
}
