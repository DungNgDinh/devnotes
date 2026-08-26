const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth.middleware');
const requireRole = require('../middleware/requireRole.middleware');
const { getStats } = require('../controllers/admin.controller');
const { getAdminComments } = require('../controllers/comment.controller');

router.get('/stats', authMiddleware, requireRole('admin'), getStats);
router.get('/comments', authMiddleware, requireRole('admin'), getAdminComments);

module.exports = router;
