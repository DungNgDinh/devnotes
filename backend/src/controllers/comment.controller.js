const mongoose = require('mongoose');
const Comment = require('../models/comment.model');
const Post = require('../models/post.model');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');

// POST /api/posts/:id/comments — public, reader/guest submit a comment
exports.createComment = catchAsync(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    throw new AppError('Post not found', 404);
  }

  const post = await Post.findOne({ _id: req.params.id, status: 'published' });
  if (!post) throw new AppError('Post not found', 404);

  const content = (req.body.content || '').trim();
  if (!content) throw new AppError('Content is required', 400);

  const comment = new Comment({ postId: post._id, content });

  if (req.user) {
    comment.userId = req.user.userId;
  } else {
    const authorName = (req.body.authorName || '').trim();
    if (!authorName) throw new AppError('Name is required', 400);
    comment.authorName = authorName;
  }

  await comment.save();
  res.status(201).json(comment);
});

// GET /api/posts/:id/comments — public, approved comments for a post, oldest first
exports.getPostComments = catchAsync(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    throw new AppError('Post not found', 404);
  }

  const post = await Post.findOne({ _id: req.params.id, status: 'published' });
  if (!post) throw new AppError('Post not found', 404);

  const comments = await Comment.find({ postId: post._id, status: 'approved' })
    .sort({ createdAt: 1 })
    .populate('userId', 'username');

  res.json(comments);
});

// GET /api/admin/comments — admin only, all statuses, filter by status, paginated
exports.getAdminComments = catchAsync(async (req, res) => {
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
});

// GET /api/admin/comments/:id — admin only
exports.getAdminCommentById = catchAsync(async (req, res) => {
  const comment = await Comment.findById(req.params.id)
    .populate('postId', 'title slug')
    .populate('userId', 'username');
  if (!comment) throw new AppError('Comment not found', 404);

  res.json(comment);
});

// PATCH /api/admin/comments/:id — admin only, update status (approve/spam/restore to pending)
exports.updateCommentStatus = catchAsync(async (req, res) => {
  const { status } = req.body;
  if (!['pending', 'approved', 'spam'].includes(status)) {
    throw new AppError('Invalid status', 400);
  }

  const comment = await Comment.findByIdAndUpdate(
    req.params.id,
    { status },
    { new: true }
  );
  if (!comment) throw new AppError('Comment not found', 404);

  res.json(comment);
});

// DELETE /api/admin/comments/:id — admin only
exports.deleteComment = catchAsync(async (req, res) => {
  const comment = await Comment.findByIdAndDelete(req.params.id);
  if (!comment) throw new AppError('Comment not found', 404);

  res.json({ message: 'Deleted successfully' });
});
