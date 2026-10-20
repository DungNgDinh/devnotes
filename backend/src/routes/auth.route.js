// backend/src/routes/auth.route.js
const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const rateLimit = require('express-rate-limit');
const User = require('../models/user.model');
const Comment = require('../models/comment.model');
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

const resetPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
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

// Reset password — consumes a one-time token issued by /forgot-password
router.post('/reset-password', resetPasswordLimiter, async (req, res) => {
  try {
    const { token, newPassword } = req.body;
    if (!token || !newPassword) {
      return res.status(400).json({ message: 'Token and new password are required' });
    }

    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
    const user = await User.findOne({
      resetPasswordTokenHash: tokenHash,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ message: 'Invalid or expired reset token' });
    }

    user.password = newPassword;
    user.resetPasswordTokenHash = null;
    user.resetPasswordExpires = null;
    await user.save();

    res.json({ message: 'Password has been reset successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get current user — identity comes from the token, never from a client-supplied id
router.get('/me', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('-password -resetPasswordTokenHash -resetPasswordExpires');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json({ user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update current user's username/email — role, isActive, password are never accepted here
router.patch('/me', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const { username, email } = req.body;
    if (username !== undefined) user.username = username;
    if (email !== undefined) user.email = email?.toLowerCase().trim();

    await user.save();

    const safeUser = user.toObject();
    delete safeUser.password;
    delete safeUser.resetPasswordTokenHash;
    delete safeUser.resetPasswordExpires;
    res.json({ user: safeUser });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: 'Username or email is already in use' });
    }
    res.status(400).json({ message: err.message });
  }
});

// Change password for the current user — requires the old password, unlike /reset-password
router.patch('/me/password', authMiddleware, async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    if (!oldPassword || !newPassword) {
      return res.status(400).json({ message: 'Old password and new password are required' });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ message: 'New password must be at least 6 characters' });
    }

    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (!(await user.comparePassword(oldPassword))) {
      return res.status(401).json({ message: 'Old password is incorrect' });
    }

    user.password = newPassword;
    await user.save();

    res.json({ message: 'Password updated successfully' });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Get current user's comment history — all statuses, newest first
router.get('/me/comments', authMiddleware, async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 10));
    const skip = (page - 1) * limit;

    const filter = { userId: req.user.userId };
    const [comments, total] = await Promise.all([
      Comment.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('postId', 'title slug'),
      Comment.countDocuments(filter),
    ]);

    res.json({
      comments,
      pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Logout — revoke the current token so it can no longer be used
router.post('/logout', authMiddleware, (req, res) => {
  tokenBlacklist.add(req.token);
  res.json({ message: 'Logged out successfully' });
});

module.exports = router;