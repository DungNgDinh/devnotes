const User = require('../models/user.model');

// GET /api/admin/users — admin only
exports.getAdminUsers = async (req, res) => {
  try {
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
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/admin/users/:id — admin only
exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });

    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PATCH /api/admin/users/:id — admin only
exports.updateUser = async (req, res) => {
  try {
    const { role, isActive, password } = req.body;

    if (role !== undefined && !['admin', 'reader'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role' });
    }
    if (password !== undefined && password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    const isSelf = req.params.id === req.user.userId;
    if (isSelf && ((role !== undefined && role !== 'admin') || isActive === false)) {
      return res.status(400).json({ message: 'Cannot modify your own account' });
    }

    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (role !== undefined) user.role = role;
    if (isActive !== undefined) user.isActive = isActive;
    if (password !== undefined) user.password = password;
    await user.save();

    const { password: _password, ...safeUser } = user.toObject();
    res.json(safeUser);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/admin/users/:id — admin only
exports.deleteUser = async (req, res) => {
  try {
    if (req.params.id === req.user.userId) {
      return res.status(400).json({ message: 'Cannot delete your own account' });
    }

    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    res.json({ message: 'Deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
