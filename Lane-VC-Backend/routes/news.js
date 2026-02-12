import express from 'express';
import { getNews, createNews, updateNews, deleteNews } from '../controllers/newsController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authenticateToken, getNews);
router.post('/', authenticateToken, createNews);
router.put('/:id', authenticateToken, updateNews);
router.delete('/:id', authenticateToken, deleteNews);

export default router;