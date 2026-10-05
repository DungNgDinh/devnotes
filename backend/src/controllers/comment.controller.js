const mongoose = require('mongoose');
const Comment = require('../models/comment.model');
const Post = require('../models/post.model');

// POST /api/posts/:id/comments — public, reader/guest submit a comment
exports.createComment = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ message: 'Post not found' });
    }

    const post = await Post.findOne({ _id: req.params.id, status: 'published' });
    if (!post) return res.status(404).json({ message: 'Post not found' });

    const content = (req.body.content || '').trim();
    if (!content) return res.status(400).json({ message: 'Content is required' });

    const comment = new Comment({ postId: post._id, content });

    if (req.user) {
      comment.userId = req.user.userId;
    } else {
      const authorName = (req.body.authorName || '').trim();
      if (!authorName) return res.status(400).json({ message: 'Name is required' });
      comment.authorName = authorName;
    }

    await comment.save();
    res.status(201).json(comment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/posts/:id/comments — public, approved comments for a post, oldest first
exports.getPostComments = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ message: 'Post not found' });
    }

    const post = await Post.findOne({ _id: req.params.id, status: 'published' });
    if (!post) return res.status(404).json({ message: 'Post not found' });

    const comments = await Comment.find({ postId: post._id, status: 'approved' })
      .sort({ createdAt: 1 })
      .populate('userId', 'username');

    res.json(comments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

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

// GET /api/admin/comments/:id — admin only
exports.getAdminCommentById = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id)
      .populate('postId', 'title slug')
      .populate('userId', 'username');
    if (!comment) return res.status(404).json({ message: 'Comment not found' });

    res.json(comment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PATCH /api/admin/comments/:id — admin only, update status (approve/spam/restore to pending)
exports.updateCommentStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!['pending', 'approved', 'spam'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const comment = await Comment.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!comment) return res.status(404).json({ message: 'Comment not found' });

    res.json(comment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/admin/comments/:id — admin only
exports.deleteComment = async (req, res) => {
  try {
    const comment = await Comment.findByIdAndDelete(req.params.id);
    if (!comment) return res.status(404).json({ message: 'Comment not found' });

    res.json({ message: 'Deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
