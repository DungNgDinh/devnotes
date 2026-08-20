const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth.middleware');
const requireRole = require('../middleware/requireRole.middleware');
const upload = require('../middleware/upload.middleware');

const {
  getPosts,
  getAdminPosts,
  getAdminPostById,
  getPostById,
  getPostBySlug,
  createPost,
  updatePost,
  deletePost,
  uploadCover
} = require('../controllers/post.controller');

router.get('/', getPosts);
router.get('/admin', authMiddleware, requireRole('admin'), getAdminPosts);
router.get('/admin/:id', authMiddleware, requireRole('admin'), getAdminPostById);
router.get('/slug/:slug', getPostBySlug);
router.get('/:id', getPostById);
router.post('/', authMiddleware, requireRole('admin'), createPost);
router.post('/upload-cover', authMiddleware, requireRole('admin'), upload.uploadCoverImage, uploadCover);
router.put('/:id', authMiddleware, requireRole('admin'), updatePost);
router.delete('/:id', authMiddleware, requireRole('admin'), deletePost);

module.exports = router;
