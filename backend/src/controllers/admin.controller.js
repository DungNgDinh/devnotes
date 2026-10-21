const Post = require('../models/post.model');
const User = require('../models/user.model');
const Comment = require('../models/comment.model');
const catchAsync = require('../utils/catchAsync');

// GET /api/admin/stats — admin only
exports.getStats = catchAsync(async (req, res) => {
  const [draftPosts, publishedPosts, adminUsers, readerUsers, pendingComments, approvedComments, spamComments] = await Promise.all([
    Post.countDocuments({ status: 'draft' }),
    Post.countDocuments({ status: 'published' }),
    User.countDocuments({ role: 'admin' }),
    User.countDocuments({ role: 'reader' }),
    Comment.countDocuments({ status: 'pending' }),
    Comment.countDocuments({ status: 'approved' }),
    Comment.countDocuments({ status: 'spam' }),
  ]);

  res.json({
    posts: {
      draft: draftPosts,
      published: publishedPosts,
      total: draftPosts + publishedPosts,
    },
    comments: {
      pending: pendingComments,
      approved: approvedComments,
      total: pendingComments + approvedComments + spamComments,
    },
    users: {
      admins: adminUsers,
      readers: readerUsers,
      total: adminUsers + readerUsers,
    },
  });
});
