const http = require('http');
const { Server } = require('socket.io');

const app = require('./app');
const env = require('./config/env');
const prisma = require('./config/db');

const server = http.createServer(app);

// Socket.io - used for real-time notifications, live class signaling, etc.
const io = new Server(server, {
  cors: { origin: env.clientUrl, credentials: true },
});

io.on('connection', (socket) => {
  // A client should emit 'authenticate' with their userId right after connecting
  // so the server can join them to a personal room for targeted notifications.
  socket.on('authenticate', (userId) => {
    if (userId) socket.join(`user:${userId}`);
  });
});

// Make io accessible from controllers/services via req.app.get('io')
app.set('io', io);

server.listen(env.port, () => {
  // eslint-disable-next-line no-console
  console.log(`LMS API listening on port ${env.port} [${env.nodeEnv}]`);
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  await prisma.$disconnect();
  server.close(() => process.exit(0));
});
