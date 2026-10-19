// backend/src/routes/auth.route.js
const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const rateLimit = require('express-rate-limit');
const User = require('../models/user.model');
const jwt = require('jsonwebtoken');
const authMiddleware = require('../middleware/auth.middleware');
const tokenBlacklist = require('../utils/tokenBlacklist');
const { sendResetPasswordEmail } = require('../utils/mailer');

const forgotPasswordLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many requests, please try again later.' },
});

// Register — public, always creates a reader account (role is never taken from the client)
router.post('/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;
    const user = new User({ username, email, password, role: 'reader' });
    await user.save();
    res.status(201).json({ message: 'Account created successfully' });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { identifier, password } = req.body;
    const user = await User.findOne({ $or: [{ username: identifier }, { email: identifier }] });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid username or password' });
    }
    if (!user.isActive) {
      return res.status(403).json({ message: 'Account is locked' });
    }

    const token = jwt.sign({ userId: user._id, role: user.role, username: user.username }, process.env.JWT_SECRET || 'secret_key_blog', { expiresIn: '7d' });
    res.json({ token });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Forgot password — always responds with the same generic message, whether
// or not the email exists, to avoid leaking which emails have an account.
router.post('/forgot-password', forgotPasswordLimiter, async (req, res) => {
  const genericResponse = { message: 'If that account exists, a reset link has been sent.' };

  try {
    const { email } = req.body;
    const user = await User.findOne({ email: email?.toLowerCase().trim() });

    if (user) {
      const rawToken = crypto.randomBytes(32).toString('hex');
      user.resetPasswordTokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
      user.resetPasswordExpires = Date.now() + 15 * 60 * 1000;
      await user.save();

      const resetLink = `${process.env.FRONTEND_URL}/reset-password/${rawToken}`;
      try {
        await sendResetPasswordEmail(user.email, resetLink);
      } catch (mailErr) {
        console.error('Failed to send reset password email:', mailErr.message);
      }
    }

    res.json(genericResponse);
  } catch (err) {
    console.error('forgot-password error:', err.message);
    res.json(genericResponse);
  }
});

// Logout — revoke the current token so it can no longer be used
router.post('/logout', authMiddleware, (req, res) => {
  tokenBlacklist.add(req.token);
  res.json({ message: 'Logged out successfully' });
});

module.exports = router;