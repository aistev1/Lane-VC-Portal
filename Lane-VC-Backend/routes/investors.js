import express from 'express';
import { 
  getInvestors, 
  getInvestor, 
  createInvestor, 
  updateInvestor, 
  deleteInvestor,
  getInvestorInvestments,
  getInvestorCompanies,
  getAvailableCompanies,
  assignCompaniesToInvestor
} from '../controllers/investorController.js';
import { authenticateToken } from '../middleware/auth.js';
import { adminOnly } from '../middleware/adminAuth.js';

const router = express.Router();

// Test route
router.get('/test', (req, res) => {
  console.log('Test route hit');
  res.json({ message: 'Test route working' });
});

// Special routes (must come before parameterized routes)
router.get('/available-companies', authenticateToken, getAvailableCompanies);

// CRUD Routes
router.get('/', authenticateToken, getInvestors);
router.get('/:id', authenticateToken, getInvestor);
router.post('/', authenticateToken, adminOnly, createInvestor);
router.put('/:id', authenticateToken, adminOnly, updateInvestor);
router.delete('/:id', authenticateToken, adminOnly, deleteInvestor);

// Related data routes
router.get('/:id/investments', authenticateToken, getInvestorInvestments);
router.get('/:id/companies', authenticateToken, getInvestorCompanies);
router.post('/:id/assign-companies', authenticateToken, adminOnly, assignCompaniesToInvestor);

export default router;
