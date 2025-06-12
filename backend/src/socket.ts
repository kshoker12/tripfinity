import { Server as IOServer, Socket } from 'socket.io';
import { createServer } from 'http';

let io: IOServer;

export function initSocket(server: ReturnType<typeof createServer>) {
  io = new IOServer(server, {
    cors: { origin: '*' }
  });

  io.on('connection', (socket: Socket) => {
    console.log(`Client connected [id=${socket.id}]`);

    socket.on('joinTrip', (tripId: string) => {
      socket.join(tripId);
      console.log(`→ ${socket.id} joined trip ${tripId}`);
    });

    socket.on('updateItinerary', (data: { tripId: string; changes: any }) => {
      io.to(data.tripId).emit('itineraryUpdated', data.changes);
    });

    socket.on('disconnect', () => {
      console.log(`Client disconnected [id=${socket.id}]`);
    });
  });
}
