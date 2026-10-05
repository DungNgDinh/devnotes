const express = require('express');
const router = express.Router();
const optionalAuth = require('../middleware/optionalAuth.middleware');

const {
  getPosts,
  getPostById,
  getPostBySlug,
  getRelatedPosts,
} = require('../controllers/post.controller');
const { createComment, getPostComments } = require('../controllers/comment.controller');

router.get('/', getPosts);
router.get('/slug/:slug', getPostBySlug);
router.get('/:id/comments', getPostComments);
router.get('/:id/related', getRelatedPosts);
router.get('/:id', getPostById);
router.post('/:id/comments', optionalAuth, createComment);

module.exports = router;
