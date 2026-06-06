import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import net from 'net';
import connectDB from './config/db.js';
import schemaRoutes from './routes/schemaRoutes.js';
import queryRoutes from './routes/queryRoutes.js';
import chatRoutes from './routes/chatRoutes.js';
import authRoutes from './routes/authRoutes.js';
import { protect } from './middleware/authMiddleware.js';

dotenv.config();

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Public auth routes
app.use('/api/auth', authRoutes);

// Protected API routes
app.use('/api/schemas', protect, schemaRoutes);
app.use('/api/queries', protect, queryRoutes);
app.use('/api/chat', protect, chatRoutes);

// Root test route
app.get('/', (req, res) => {
  res.send('Query Bridge AI Agent Server is running.');
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    message: 'An internal server error occurred',
    error: process.env.NODE_ENV === 'development' ? err.message : {}
  });
});

// Prevent unhandled promise rejections from crashing the process
process.on('unhandledRejection', (reason) => {
  console.error('Unhandled promise rejection:', reason);
});

process.on('uncaughtException', (err) => {
  console.error('Uncaught exception:', err);
});

const isPortAvailable = (port) =>
  new Promise((resolve) => {
    const tester = net.createServer();
    tester.once('error', () => resolve(false));
    tester.once('listening', () => tester.close(() => resolve(true)));
    tester.listen(port);
  });

const findAvailablePort = async (preferredPort, maxAttempts = 10) => {
  for (let i = 0; i < maxAttempts; i++) {
    const port = preferredPort + i;
    if (await isPortAvailable(port)) {
      if (i > 0) {
        console.warn(`\nPort ${preferredPort} is already in use by another process.`);
        console.warn(`Started on fallback port ${port} instead.`);
        console.warn(`If the client cannot connect, create client/.env with:`);
        console.warn(`  VITE_SERVER_URL=http://localhost:${port}\n`);
        console.warn(`To free port ${preferredPort} on Windows, run:`);
        console.warn(`  netstat -ano | findstr :${preferredPort}`);
        console.warn(`  taskkill /PID <pid> /F\n`);
      }
      return port;
    }
  }
  throw new Error(`No available port found between ${preferredPort} and ${preferredPort + maxAttempts - 1}`);
};

const startServer = async () => {
  await connectDB();

  const preferredPort = Number(process.env.PORT) || 5000;
  const port = await findAvailablePort(preferredPort);

  app.listen(port, () => {
    console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${port}`);
  });
};

startServer().catch((err) => {
  console.error('Failed to start server:', err.message);
  process.exit(1);
});
