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
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');

const forgotPasswordLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many requests, please try again later.' },
  skip: () => process.env.NODE_ENV === 'test',
});

const resetPasswordLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many requests, please try again later.' },
  skip: () => process.env.NODE_ENV === 'test',
});

// Register — public, always creates a reader account (role is never taken from the client)
router.post('/register', catchAsync(async (req, res) => {
  const { username, email, password } = req.body;
  const user = new User({ username, email, password, role: 'reader' });
  await user.save();
  res.status(201).json({ message: 'Account created successfully' });
}));

// Login
router.post('/login', catchAsync(async (req, res) => {
  const { identifier, password } = req.body;
  const user = await User.findOne({ $or: [{ username: identifier }, { email: identifier }] });
  if (!user || !(await user.comparePassword(password))) {
    throw new AppError('Invalid username or password', 401);
  }
  if (!user.isActive) {
    throw new AppError('Account is locked', 403);
  }

  const token = jwt.sign({ userId: user._id, role: user.role, username: user.username }, process.env.JWT_SECRET || 'secret_key_blog', { expiresIn: '7d' });
  res.json({ token });
}));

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
router.post('/reset-password', resetPasswordLimiter, catchAsync(async (req, res) => {
  const { token, newPassword } = req.body;
  if (!token || !newPassword) {
    throw new AppError('Token and new password are required', 400);
  }

  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  const user = await User.findOne({
    resetPasswordTokenHash: tokenHash,
    resetPasswordExpires: { $gt: Date.now() },
  });

  if (!user) {
    throw new AppError('Invalid or expired reset token', 400);
  }

  user.password = newPassword;
  user.resetPasswordTokenHash = null;
  user.resetPasswordExpires = null;
  await user.save();

  res.json({ message: 'Password has been reset successfully' });
}));

// Get current user — identity comes from the token, never from a client-supplied id
router.get('/me', authMiddleware, catchAsync(async (req, res) => {
  const user = await User.findById(req.user.userId).select('-password -resetPasswordTokenHash -resetPasswordExpires');
  if (!user) {
    throw new AppError('User not found', 404);
  }
  res.json({ user });
}));

// Update current user's username/email — role, isActive, password are never accepted here
router.patch('/me', authMiddleware, catchAsync(async (req, res) => {
  const user = await User.findById(req.user.userId);
  if (!user) {
    throw new AppError('User not found', 404);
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
}));

// Change password for the current user — requires the old password, unlike /reset-password
router.patch('/me/password', authMiddleware, catchAsync(async (req, res) => {
  const { oldPassword, newPassword } = req.body;
  if (!oldPassword || !newPassword) {
    throw new AppError('Old password and new password are required', 400);
  }
  if (newPassword.length < 6) {
    throw new AppError('New password must be at least 6 characters', 400);
  }

  const user = await User.findById(req.user.userId);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  if (!(await user.comparePassword(oldPassword))) {
    throw new AppError('Old password is incorrect', 401);
  }

  user.password = newPassword;
  await user.save();

  res.json({ message: 'Password updated successfully' });
}));

// Get current user's comment history — all statuses, newest first
router.get('/me/comments', authMiddleware, catchAsync(async (req, res) => {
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
}));

// Logout — revoke the current token so it can no longer be used
router.post('/logout', authMiddleware, (req, res) => {
  tokenBlacklist.add(req.token);
  res.json({ message: 'Logged out successfully' });
});

module.exports = router;