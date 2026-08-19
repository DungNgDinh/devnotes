const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth.middleware');
const requireRole = require('../middleware/requireRole.middleware');
const { getStats } = require('../controllers/admin.controller');

router.get('/stats', authMiddleware, requireRole('admin'), getStats);

module.exports = router;
