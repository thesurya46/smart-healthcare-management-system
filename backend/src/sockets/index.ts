import { Server } from 'socket.io';

export let io: Server;

export const initSocket = (server: any) => {
  io = new Server(server, {
    cors: { origin: '*' },
  });

  io.on('connection', (socket) => {
    socket.on('join', (userId: string) => socket.join(userId));
  });

  return io;
};
