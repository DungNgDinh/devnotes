const Comment = require('../models/comment.model');

// GET /api/admin/comments — admin only, all statuses, filter by status, paginated
exports.getAdminComments = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 10));
    const skip = (page - 1) * limit;

    const filter = {};
    if (['pending', 'approved', 'spam'].includes(req.query.status)) {
      filter.status = req.query.status;
    }

    const [comments, total] = await Promise.all([
      Comment.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('postId', 'title slug')
        .populate('userId', 'username'),
      Comment.countDocuments(filter),
    ]);

    res.json({
      comments,
      pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
