const jwt = require('jsonwebtoken');

function signToken({ userId = '507f1f77bcf86cd799439011', role = 'admin', username = 'test-admin' } = {}) {
  return jwt.sign(
    { userId, role, username },
    process.env.JWT_SECRET || 'secret_key_blog',
    { expiresIn: '1h' }
  );
}

function adminAuthHeader(overrides) {
  return `Bearer ${signToken({ role: 'admin', ...overrides })}`;
}

function readerAuthHeader(overrides) {
  return `Bearer ${signToken({ role: 'reader', ...overrides })}`;
}

module.exports = { signToken, adminAuthHeader, readerAuthHeader };
