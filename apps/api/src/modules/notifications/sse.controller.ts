import { Request, Response } from 'express';

// In-memory map: userId → SSE response stream
const clients = new Map<string, Response>();

export function sseHandler(req: Request, res: Response) {
  res.set({
    'Content-Type':      'text/event-stream',
    'Cache-Control':     'no-cache',
    'Connection':        'keep-alive',
    'X-Accel-Buffering': 'no', // disable Nginx buffering
  });
  res.flushHeaders();

  const userId = req.user!.id;
  clients.set(userId, res);

  // Send heartbeat every 30s to keep connection alive through proxies
  const heartbeat = setInterval(() => res.write(': heartbeat\n\n'), 30000);

  // Send connected confirmation
  res.write(`event: connected\ndata: {"userId":"${userId}"}\n\n`);

  req.on('close', () => {
    clients.delete(userId);
    clearInterval(heartbeat);
  });
}

// Push a notification to a specific user
export function pushNotification(userId: string, notification: any) {
  const client = clients.get(userId);
  if (!client) return; // user not connected
  client.write(`event: notification\ndata: ${JSON.stringify(notification)}\n\n`);
}

// Broadcast to multiple users (e.g. project members)
export function broadcast(userIds: string[], notification: any) {
  userIds.forEach(id => pushNotification(id, notification));
}
