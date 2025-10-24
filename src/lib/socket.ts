import { Server } from 'socket.io';

export function setupSocket(io: Server) {
  io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    // Handle real-time property updates
    socket.on('property-update', (data) => {
      socket.broadcast.emit('property-updated', data);
    });

    // Handle new property notifications
    socket.on('new-property', (data) => {
      socket.broadcast.emit('property-added', data);
    });

    // Handle agent status updates
    socket.on('agent-status', (data) => {
      socket.broadcast.emit('agent-status-updated', data);
    });

    // Handle chat messages
    socket.on('chat-message', (data) => {
      socket.broadcast.emit('chat-message-received', data);
    });

    socket.on('disconnect', () => {
      console.log('User disconnected:', socket.id);
    });
  });
}

export default setupSocket;