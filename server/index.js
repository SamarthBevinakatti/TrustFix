const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const http = require('http');
let SocketIOServer = null;
try {
  // Socket.IO is optional. If it's not installed, server should still run.
  SocketIOServer = require('socket.io').Server;
} catch (e) {
  SocketIOServer = null;
}

dotenv.config();
const app = express();
app.use(cors());
// Base64 image uploads can be large; bump the payload limit for demo.
app.use(express.json({ limit: '15mb' }));

app.get('/api/health', (req, res) => {
  res.json({ ok: true, ts: Date.now() });
});

const PORT = Number(process.env.PORT) || 5000;

// Routes
const authRoutes = require('./routes/auth');
const serviceRoutes = require('./routes/services');
const bookingRoutes = require('./routes/bookings');
const aiRoutes = require('./routes/ai');
const notificationRoutes = require('./routes/notifications');
const reviewRoutes = require('./routes/reviews');
const chatRoutes = require('./routes/chat');
const { seedServicesIfEmpty } = require('./seed/services');

app.use('/api/auth', authRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/chat', chatRoutes);

async function start() {
  try {
    const mongoUri = process.env.MONGODB_URI;
    if (mongoUri) {
      await mongoose.connect(mongoUri);
      console.log('Connected to MongoDB');
    } else {
      try {
        const mongod = await MongoMemoryServer.create();
        const uri = mongod.getUri();
        await mongoose.connect(uri);
        console.log('Connected to in-memory MongoDB');
      } catch (e) {
        // If downloading MongoDB binaries is blocked, don't hard-crash.
        // App will still boot, but DB-backed features won't work until MONGO_URI is provided.
        console.warn('MongoMemoryServer failed to start. Set MONGO_URI to use a real MongoDB instance.');
        console.warn('Reason:', e?.message || e);
      }
    }

    if (mongoose.connection.readyState === 1) {
      const seeded = await seedServicesIfEmpty();
      if (seeded.seeded) console.log(`Seeded services: ${seeded.count}`);
    }

  const httpServer = http.createServer(app);

    // Optional realtime chat via Socket.IO
    if (SocketIOServer) {
      const io = new SocketIOServer(httpServer, {
        cors: {
          origin: '*',
          methods: ['GET', 'POST'],
        },
      });

      // Socket auth with the same JWT secret
      const jwt = require('jsonwebtoken');
      const User = require('./models/User');
      const Booking = require('./models/Booking');
      const ChatMessage = require('./models/ChatMessage');
      const JWT_SECRET = process.env.JWT_SECRET || 'changeme';

      io.use(async (socket, next) => {
        try {
          const token = socket.handshake.auth?.token;
          if (!token) return next(new Error('No token'));
          const decoded = jwt.verify(token, JWT_SECRET);
          const user = await User.findById(decoded.id);
          if (!user) return next(new Error('Invalid token'));
          socket.user = user;
          next();
        } catch (e) {
          next(new Error('Invalid token'));
        }
      });

      io.on('connection', (socket) => {
        socket.on('joinBooking', async ({ bookingId }) => {
          try {
            const booking = await Booking.findById(bookingId);
            if (!booking) return;
            const isCustomer = String(booking.user) === String(socket.user._id);
            const isWorker = booking.worker && String(booking.worker) === String(socket.user._id);
            if (!isCustomer && !isWorker) return;
            socket.join(`booking:${bookingId}`);
          } catch {}
        });

        socket.on('chat:send', async ({ bookingId, type, text, image, location }) => {
          try {
            const booking = await Booking.findById(bookingId);
            if (!booking) return;
            const isCustomer = String(booking.user) === String(socket.user._id);
            const isWorker = booking.worker && String(booking.worker) === String(socket.user._id);
            if (!isCustomer && !isWorker) return;

            const receiver = isCustomer ? booking.worker : booking.user;
            if (!receiver) return;

            const allowedTypes = ['text', 'image', 'location', 'instruction'];
            const safeType = allowedTypes.includes(type) ? type : 'text';
            const msg = await ChatMessage.create({
              booking: booking._id,
              sender: socket.user._id,
              receiver,
              type: safeType,
              text: text || '',
              image: image || null,
              location: location || null,
            });

            io.to(`booking:${bookingId}`).emit('chat:new', msg);
          } catch {}
        });
      });
    } else {
      console.warn('socket.io not installed; realtime chat disabled (REST chat history still works).');
    }

    const listen = (port) => {
      httpServer.listen(port, () => console.log(`Server running on port ${port}`));
    };

    httpServer.on('error', (err) => {
      if (err && err.code === 'EADDRINUSE') {
        const nextPort = (httpServer.address()?.port || PORT) + 1;
        console.warn(`Port ${PORT} in use. Retrying on ${nextPort}...`);
        setTimeout(() => listen(nextPort), 250);
        return;
      }
      console.error('Server error:', err);
      process.exit(1);
    });

    listen(PORT);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

start();

