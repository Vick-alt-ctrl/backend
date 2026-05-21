import express from 'express';
import {
  createProduct,
  getProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  getPendingProducts,
  approveProduct,
  rejectProduct,
} from '../controllers/productController.js';
import { authenticateToken, authenticateAdmin } from '../middleware/auth.js';

const router = express.Router();

// Public routes
router.get('/', getProducts);

// Admin routes
router.get('/admin/pending', authenticateAdmin, getPendingProducts);
router.put('/:id/approve', authenticateAdmin, approveProduct);
router.put('/:id/reject', authenticateAdmin, rejectProduct);

// Public item lookup
router.get('/:id', getProductById);

// Protected routes (requires authentication)
router.post('/', authenticateToken, createProduct);
router.put('/:id', authenticateToken, updateProduct);
router.delete('/:id', authenticateToken, deleteProduct);

export default router;
