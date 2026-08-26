const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth.middleware');
const requireRole = require('../middleware/requireRole.middleware');
const { getStats } = require('../controllers/admin.controller');
const { getAdminComments, updateCommentStatus, deleteComment } = require('../controllers/comment.controller');

router.get('/stats', authMiddleware, requireRole('admin'), getStats);
router.get('/comments', authMiddleware, requireRole('admin'), getAdminComments);
router.patch('/comments/:id', authMiddleware, requireRole('admin'), updateCommentStatus);
router.delete('/comments/:id', authMiddleware, requireRole('admin'), deleteComment);

module.exports = router;
