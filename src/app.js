const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const dotenv = require('dotenv');
dotenv.config();

const corsMiddleware = require('./middleware/cors');
const { generalLimiter } = require('./middleware/ratelimiter');

const app = express();
const server = http.createServer(app);

// ✅ CORS — must be before everything else
app.use(corsMiddleware);

// ✅ Parse JSON bodies
app.use(express.json());

// ✅ General rate limiter — applies to all routes
app.use(generalLimiter);

// Socket.io — uses its own CORS since it's a separate protocol
const io = new Server(server, {
  cors: {
    origin: [
      'http://localhost:3000',
      'http://localhost:5173',
      process.env.FRONTEND_URL
    ].filter(Boolean),
    methods: ['GET', 'POST'],
    credentials: true
  }
});

// Make io accessible in all controllers via req.io
app.use((req, res, next) => {
  req.io = io;
  next();
});

// Socket.io connection handling
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  socket.on('join_project', (projectId) => {
    socket.join(`project_${projectId}`);
    console.log(`Socket ${socket.id} joined project_${projectId}`);
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// ─── Routes ───────────────────────────────────────────────
app.use('/auth',                     require('./routes/auth'));
app.use('/projects',                 require('./routes/projects'));
app.use('/projects/:projectId/bugs', require('./routes/bugs'));

// ─── Health check ─────────────────────────────────────────
app.get('/', (req, res) => res.json({ message: 'Bug Tracker API 🐛' }));

// ─── Global error handler ─────────────────────────────────
app.use((err, req, res, next) => {
  if (err.message && err.message.startsWith('CORS policy')) {
    return res.status(403).json({ error: err.message });
  }
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong.' });
});

// ✅ Export both app and server
// - app for Jest/supertest (doesn't need to listen)
// - server for server.js (starts the actual HTTP+WebSocket server)
module.exports = { app, server };