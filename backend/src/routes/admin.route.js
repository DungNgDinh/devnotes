const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth.middleware');
const requireRole = require('../middleware/requireRole.middleware');
const upload = require('../middleware/upload.middleware');
const { getStats } = require('../controllers/admin.controller');
const { getAdminComments, getAdminCommentById, updateCommentStatus, deleteComment } = require('../controllers/comment.controller');
const { getCategories, createCategory, updateCategory, deleteCategory } = require('../controllers/category.controller');
const { getMenu, createMenuItem, updateMenuItem, deleteMenuItem, reorderMenuItems } = require('../controllers/menuItem.controller');
const { getAdminUsers, getUserById, updateUser, deleteUser } = require('../controllers/user.controller');
const { updateSettings, uploadLogo } = require('../controllers/siteSetting.controller');
const {
  getAdminPosts,
  getAdminPostById,
  createPost,
  updatePost,
  deletePost,
  uploadCover,
} = require('../controllers/post.controller');

router.get('/stats', authMiddleware, requireRole('admin'), getStats);
router.get('/users', authMiddleware, requireRole('admin'), getAdminUsers);
router.get('/users/:id', authMiddleware, requireRole('admin'), getUserById);
router.patch('/users/:id', authMiddleware, requireRole('admin'), updateUser);
router.delete('/users/:id', authMiddleware, requireRole('admin'), deleteUser);
router.get('/comments', authMiddleware, requireRole('admin'), getAdminComments);
router.get('/comments/:id', authMiddleware, requireRole('admin'), getAdminCommentById);
router.patch('/comments/:id', authMiddleware, requireRole('admin'), updateCommentStatus);
router.delete('/comments/:id', authMiddleware, requireRole('admin'), deleteComment);

router.get('/categories', authMiddleware, requireRole('admin'), getCategories);
router.post('/categories', authMiddleware, requireRole('admin'), createCategory);
router.put('/categories/:id', authMiddleware, requireRole('admin'), updateCategory);
router.delete('/categories/:id', authMiddleware, requireRole('admin'), deleteCategory);

router.get('/menu', authMiddleware, requireRole('admin'), getMenu);
router.post('/menu', authMiddleware, requireRole('admin'), createMenuItem);
router.patch('/menu/reorder', authMiddleware, requireRole('admin'), reorderMenuItems);
router.put('/menu/:id', authMiddleware, requireRole('admin'), updateMenuItem);
router.delete('/menu/:id', authMiddleware, requireRole('admin'), deleteMenuItem);

router.get('/posts', authMiddleware, requireRole('admin'), getAdminPosts);
router.get('/posts/:id', authMiddleware, requireRole('admin'), getAdminPostById);
router.post('/posts', authMiddleware, requireRole('admin'), createPost);
router.post('/posts/upload-cover', authMiddleware, requireRole('admin'), upload.uploadCoverImage, uploadCover);
router.put('/posts/:id', authMiddleware, requireRole('admin'), updatePost);
router.delete('/posts/:id', authMiddleware, requireRole('admin'), deletePost);

router.put('/settings', authMiddleware, requireRole('admin'), updateSettings);
router.post('/settings/upload-logo', authMiddleware, requireRole('admin'), upload.uploadLogoImage, uploadLogo);

module.exports = router;
