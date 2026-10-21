const User = require('../models/user.model');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');

// GET /api/admin/users — admin only
exports.getAdminUsers = catchAsync(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 10));
  const skip = (page - 1) * limit;

  const [users, total] = await Promise.all([
    User.find().select('-password').sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(),
  ]);

  res.json({
    users,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  });
});

// GET /api/admin/users/:id — admin only
exports.getUserById = catchAsync(async (req, res) => {
  const user = await User.findById(req.params.id).select('-password');
  if (!user) throw new AppError('User not found', 404);

  res.json(user);
});

// PATCH /api/admin/users/:id — admin only
exports.updateUser = catchAsync(async (req, res) => {
  const { role, isActive, password } = req.body;

  if (role !== undefined && !['admin', 'reader'].includes(role)) {
    throw new AppError('Invalid role', 400);
  }
  if (password !== undefined && password.length < 6) {
    throw new AppError('Password must be at least 6 characters', 400);
  }

  const isSelf = req.params.id === req.user.userId;
  if (isSelf && ((role !== undefined && role !== 'admin') || isActive === false)) {
    throw new AppError('Cannot modify your own account', 400);
  }

  const user = await User.findById(req.params.id);
  if (!user) throw new AppError('User not found', 404);

  if (role !== undefined) user.role = role;
  if (isActive !== undefined) user.isActive = isActive;
  if (password !== undefined) user.password = password;
  await user.save();

  const { password: _password, ...safeUser } = user.toObject();
  res.json(safeUser);
});

// DELETE /api/admin/users/:id — admin only
exports.deleteUser = catchAsync(async (req, res) => {
  if (req.params.id === req.user.userId) {
    throw new AppError('Cannot delete your own account', 400);
  }

  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) throw new AppError('User not found', 404);

  res.json({ message: 'Deleted successfully' });
});
