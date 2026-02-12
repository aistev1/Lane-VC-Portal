import express from 'express';
import { 
  getInvestments, 
  getInvestment, 
  createInvestment, 
  updateInvestment, 
  deleteInvestment 
} from '../controllers/investmentController.js';
import { authenticateToken } from '../middleware/auth.js';
import { adminOnly } from '../middleware/adminAuth.js';

const router = express.Router();

// CRUD Routes
router.get('/', authenticateToken, getInvestments);
router.get('/:id', authenticateToken, getInvestment);
router.post('/', authenticateToken, adminOnly, createInvestment);
router.put('/:id', authenticateToken, adminOnly, updateInvestment);
router.delete('/:id', authenticateToken, adminOnly, deleteInvestment);

export default router;
