import express from 'express';
import {
  signup,
  login,
  logout,
  logoutAllDevices,
  getDeviceSessions,
} from '../controllers/authController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Public routes
router.post('/signup', signup);
router.post('/login', login);

// Protected routes
router.post('/logout', authenticateToken, logout);
router.post('/logout-all-devices', authenticateToken, logoutAllDevices);
router.get('/device-sessions', authenticateToken, getDeviceSessions);

export default router;
