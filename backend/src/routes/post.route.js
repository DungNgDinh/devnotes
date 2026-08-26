const express = require('express');
const router = express.Router();

const {
  getPosts,
  getPostById,
  getPostBySlug,
} = require('../controllers/post.controller');

router.get('/', getPosts);
router.get('/slug/:slug', getPostBySlug);
router.get('/:id', getPostById);

module.exports = router;
