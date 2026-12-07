import { IoAdapter } from '@nestjs/platform-socket.io';
import { ServerOptions, Server, Socket } from 'socket.io';

export class WebsocketAdapter extends IoAdapter {
  createIOServer(port: number, options?: ServerOptions) {
    const server: Server = super.createIOServer(3003, {
      ...options,
      cors: {
        origin: '*',
        credentials: true,
      },
    });

    const authMiddleware = (socket: Socket, next: (err?: any) => void) => {
      console.log(`Client connected: ${socket.id}`);

      socket.on('disconnect', () => {
        console.log(`Client disconnected: ${socket.id}`);
      });
      next();
    };

    server.use(authMiddleware); // áp dụng cho main '/'
    server.of(/.*/).use(authMiddleware);

    return server;
  }
}
