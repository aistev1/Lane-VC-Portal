import express from 'express';
import { 
  getProfiles, 
  getProfile, 
  getCurrentProfile,
  createProfile, 
  updateProfile,
  updateCurrentProfile,
  deleteProfile,
  upload,
  changePassword
} from '../controllers/profileController.js';
import { authenticateToken } from '../middleware/auth.js';
import { adminOnly } from '../middleware/adminAuth.js';

const router = express.Router();

// Authenticated routes
router.get('/me', authenticateToken, getCurrentProfile);
router.put('/me', authenticateToken, upload.single('profilePicture'), updateCurrentProfile);

// 🔐 Change password
router.put('/change-password', authenticateToken, changePassword);
// Admin-only CRUD routes
router.get('/', authenticateToken, adminOnly, getProfiles);
router.get('/:id', authenticateToken, adminOnly, getProfile);
router.post('/', authenticateToken, adminOnly, createProfile);
router.put('/:id', authenticateToken, adminOnly, updateProfile);
router.delete('/:id', authenticateToken, adminOnly, deleteProfile);

export default router;
