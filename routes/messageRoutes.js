import express from 'express';
import {
  sendMessage,
  getMessages,
  markAsRead,
  deleteMessage,
  getUnreadCount,
} from '../controllers/messageController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// All message routes require authentication
router.use(authenticateToken);

router.post('/', sendMessage);
router.get('/', getMessages);
router.get('/unread-count', getUnreadCount);
router.put('/:messageId/read', markAsRead);
router.delete('/:messageId', deleteMessage);

export default router;
