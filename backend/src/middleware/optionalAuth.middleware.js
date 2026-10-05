// backend/src/middleware/optionalAuth.middleware.js
const jwt = require('jsonwebtoken');
const tokenBlacklist = require('../utils/tokenBlacklist');

// Decodes the token into req.user when present and valid, but never blocks
// the request — missing, blacklisted, or invalid/expired tokens are all
// treated as a guest request instead of failing with 401.
module.exports = function (req, res, next) {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  if (!token || tokenBlacklist.has(token)) return next();

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET || 'secret_key_blog');
    req.token = token;
  } catch {
    // invalid/expired token — fall through as guest
  }
  next();
};
