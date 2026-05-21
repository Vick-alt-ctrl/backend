import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDatabase } from './config/database.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import authRoutes from './routes/authRoutes.js';
import productRoutes from './routes/productRoutes.js';
import messageRoutes from './routes/messageRoutes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 4000;
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';
const FRONTEND_PRODUCTION = process.env.FRONTEND_URL_PRODUCTION || 'https://joshua-marketplace.netlify.app';

// Middleware
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// CORS Configuration
app.use(
  cors({
    origin: (origin, callback) => {
      const allowedOrigins = [
        FRONTEND_URL,
        FRONTEND_PRODUCTION,
        'http://localhost:3000',
        'http://localhost:5173',
        'http://127.0.0.1:3000',
        'http://127.0.0.1:5173',
        'http://localhost:4000',
      ];

      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error('CORS policy: Origin not allowed'), false);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// Environment validation
if (!process.env.JWT_SECRET) {
  console.warn('⚠️  WARNING: JWT_SECRET is not set in environment variables.');
  console.warn('   Set it in .env file for production deployment.');
}

if (!process.env.DATABASE_URL) {
  console.warn('⚠️  WARNING: DATABASE_URL is not set in environment variables.');
  console.warn('   Set it in .env file for production deployment.');
}

// Initialize database
async function startServer() {
  try {
    await connectDatabase();
    console.log('✓ Database connected successfully');

    // Routes
    app.get('/api', (req, res) => {
      res.json({
        message: '✓ Joshua Marketplace API is running',
        version: '1.0.0',
        endpoints: {
          auth: '/api/auth',
          products: '/api/products',
        },
      });
    });

    app.use('/api/auth', authRoutes);
    app.use('/api/products', productRoutes);
    app.use('/api/messages', messageRoutes);

    // Health check
    app.get('/api/health', (req, res) => {
      res.json({
        status: 'healthy',
        timestamp: new Date(),
      });
    });

    // 404 handler
    app.use(notFoundHandler);

    // Error handler (must be last)
    app.use(errorHandler);

    // Start server
    app.listen(PORT, () => {
      console.log(`✓ Server running on http://localhost:${PORT}`);
      console.log(`✓ Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log('\nAvailable endpoints:');
      console.log('  POST   /api/auth/signup');
      console.log('  POST   /api/auth/login');
      console.log('  POST   /api/auth/logout (protected)');
      console.log('  POST   /api/auth/logout-all-devices (protected)');
      console.log('  GET    /api/auth/device-sessions (protected)');
      console.log('  POST   /api/products (protected)');
      console.log('  GET    /api/products');
      console.log('  GET    /api/products/:id');
      console.log('  PUT    /api/products/:id (protected)');
      console.log('  DELETE /api/products/:id (protected)');
      console.log('  GET    /api/products/admin/pending (admin only)');
      console.log('  PUT    /api/products/:id/approve (admin only)');
      console.log('  PUT    /api/products/:id/reject (admin only)');
    });
  } catch (error) {
    console.error('✗ Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
