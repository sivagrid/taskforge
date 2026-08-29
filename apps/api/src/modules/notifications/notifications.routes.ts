import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { sseHandler } from './sse.controller';

const router = Router();

// SSE stream — GET /api/notifications/stream
router.get('/stream', authenticate, sseHandler);

export const notificationRoutes = router;
