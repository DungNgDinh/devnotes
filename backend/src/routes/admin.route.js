const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth.middleware');
const requireRole = require('../middleware/requireRole.middleware');
const { getStats } = require('../controllers/admin.controller');
const { getAdminComments, getAdminCommentById, updateCommentStatus, deleteComment } = require('../controllers/comment.controller');
const { getCategories, createCategory, updateCategory, deleteCategory } = require('../controllers/category.controller');

router.get('/stats', authMiddleware, requireRole('admin'), getStats);
router.get('/comments', authMiddleware, requireRole('admin'), getAdminComments);
router.get('/comments/:id', authMiddleware, requireRole('admin'), getAdminCommentById);
router.patch('/comments/:id', authMiddleware, requireRole('admin'), updateCommentStatus);
router.delete('/comments/:id', authMiddleware, requireRole('admin'), deleteComment);

router.get('/categories', authMiddleware, requireRole('admin'), getCategories);
router.post('/categories', authMiddleware, requireRole('admin'), createCategory);
router.put('/categories/:id', authMiddleware, requireRole('admin'), updateCategory);
router.delete('/categories/:id', authMiddleware, requireRole('admin'), deleteCategory);

module.exports = router;
