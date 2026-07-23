const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth.middleware');
const requireRole = require('../middleware/requireRole.middleware');

const {
  getPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost
} = require('../controllers/post.controller');

router.get('/', getPosts);
router.get('/:id', getPostById);
router.post('/', authMiddleware, requireRole('admin'), createPost);
router.put('/:id', authMiddleware, requireRole('admin'), updatePost);
router.delete('/:id', authMiddleware, requireRole('admin'), deletePost);

module.exports = router;
