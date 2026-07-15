// backend/src/utils/tokenBlacklist.js
// In-memory blacklist for logged-out JWTs. Reset on server restart —
// fine for dev/learning, swap for Redis in production so it's shared
// across restarts and multiple server instances.
const blacklist = new Set();

module.exports = {
  add(token) {
    blacklist.add(token);
  },
  has(token) {
    return blacklist.has(token);
  }
};
