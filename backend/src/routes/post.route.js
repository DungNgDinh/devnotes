const express = require('express');
const router = express.Router();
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
router.post('/', requireRole('admin'), createPost);
router.put('/:id', requireRole('admin'), updatePost);
router.delete('/:id', requireRole('admin'), deletePost);

module.exports = router;
