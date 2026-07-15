// backend/src/middleware/auth.js
const jwt = require('jsonwebtoken');
const tokenBlacklist = require('../utils/tokenBlacklist');

module.exports = function(req, res, next) {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ message: 'No token provided' });

  if (tokenBlacklist.has(token)) {
    return res.status(401).json({ message: 'Token revoked' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret_key_blog');
    req.user = decoded;
    req.token = token;
    next();
  } catch (err) {
    res.status(401).json({ message: 'Invalid token' });
  }
};