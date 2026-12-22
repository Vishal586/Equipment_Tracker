import express from 'express';
import helmet from 'helmet';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import { Server } from 'socket.io';
import routes from './routes/index.js';
import { verify } from './middleware/auth.js';
import { errorHandler } from './middleware/errors.js';

export function createApp() {
  const app = express();
  const server = createServer(app);
  const io = new Server(server);
  io.use((socket, next) => {
    try {
      socket.user = verify(socket.handshake.auth.token);
      next();
    } catch {
      next(new Error('Unauthorized'));
    }
  });
  app.set('io', io);
  // HTTPS upgrade is off so the app also works over plain HTTP on a LAN.
  app.use(helmet({ contentSecurityPolicy: { directives: { upgradeInsecureRequests: null } } }));
  app.use(express.json({ limit: '10kb' }));
  app.use('/api', routes);
  app.use(express.static(fileURLToPath(new URL('../client/dist', import.meta.url))));
  app.use(errorHandler);
  return { server, io };
}
