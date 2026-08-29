import 'dotenv/config';
import http from 'http';
import { Server as SocketServer } from 'socket.io';
import { createAdapter } from '@socket.io/redis-adapter';
import jwt from 'jsonwebtoken';
import { createClient } from 'redis';

import { createApp }       from './app';
import { connectDatabase } from './config/database';
import { redis }           from './config/redis';
import { env }             from './config/env';

async function bootstrap() {
  await connectDatabase();
  await redis.connect();

  const app        = createApp();
  const httpServer = http.createServer(app);

  // ─── Socket.io ───────────────────────────────────────────────────────
  const io = new SocketServer(httpServer, {
    cors: { origin: env.ALLOWED_ORIGIN, credentials: true },
  });

  // Redis adapter: events broadcast across multiple Node.js instances
  const pubClient = createClient({ url: env.REDIS_URL });
  const subClient = pubClient.duplicate();
  await Promise.all([pubClient.connect(), subClient.connect()]);
  io.adapter(createAdapter(pubClient as any, subClient as any));

  // Middleware: authenticate socket connection via JWT
  io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    try {
      const payload = jwt.verify(token, env.JWT_SECRET) as any;
      socket.data.userId = payload.sub;
      socket.data.role   = payload.role;
      next();
    } catch {
      next(new Error('Authentication failed'));
    }
  });

  io.on('connection', socket => {
    console.log(`Socket connected: ${socket.data.userId}`);

    // Join project room — only receive events for projects user is in
    socket.on('join:project', (projectId: string) => {
      socket.join(`project:${projectId}`);
    });

    socket.on('leave:project', (projectId: string) => {
      socket.leave(`project:${projectId}`);
    });

    socket.on('disconnect', () => {
      console.log(`Socket disconnected: ${socket.data.userId}`);
    });
  });

  // Export emit helper for use in task service
  (global as any).emitTaskUpdate = (projectId: string, event: string, data: any) => {
    io.to(`project:${projectId}`).emit(event, data);
  };

  // ─── Start ────────────────────────────────────────────────────────────
  const PORT = parseInt(env.PORT);
  httpServer.listen(PORT, () => {
    console.log(`🚀 TaskForge API running on http://localhost:${PORT}`);
  });
}

bootstrap().catch(err => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
