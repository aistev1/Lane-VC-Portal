import express from 'express';
import { 
  getCompanies, 
  getCompany, 
  getCompanyInvestors,
  createCompany, 
  updateCompany, 
  deleteCompany 
} from '../controllers/companyController.js';
import { authenticateToken } from '../middleware/auth.js';
import { adminOnly } from '../middleware/adminAuth.js';

const router = express.Router();

// CRUD Routes (more specific routes first)
router.get('/', authenticateToken, getCompanies);
router.get('/:id/investors', authenticateToken, adminOnly, getCompanyInvestors);
router.get('/:id', authenticateToken, getCompany);
router.post('/', authenticateToken, adminOnly, createCompany);
router.put('/:id', authenticateToken, adminOnly, updateCompany);
router.delete('/:id', authenticateToken, adminOnly, deleteCompany);

export default router;
