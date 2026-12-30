import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import app from './app';
import { env } from './config/env';
import { prisma } from './config/database';

export const httpServer = http.createServer(app);

export const io = new SocketIOServer(httpServer, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE'],
  },
});

io.on('connection', (socket) => {
  console.log(`[Socket.io] Client connected: ${socket.id}`);

  // Join radar room or specific vehicle room
  socket.on('join_radar', () => {
    socket.join('radar_room');
  });

  socket.on('disconnect', () => {
    console.log(`[Socket.io] Client disconnected: ${socket.id}`);
  });
});

const startServer = async () => {
  try {
    // Verify DB connectivity
    await prisma.$connect();
    console.log('PostgreSQL database connection established successfully via Prisma.');

    httpServer.listen(env.PORT, () => {
      console.log(`TB-MoveTrack Backend API with WebSockets listening on port ${env.PORT} [${env.NODE_ENV}]`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
