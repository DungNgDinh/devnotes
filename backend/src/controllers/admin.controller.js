const Post = require('../models/post.model');
const User = require('../models/user.model');

// GET /api/admin/stats — admin only
exports.getStats = async (req, res) => {
  try {
    const [draftPosts, publishedPosts, adminUsers, readerUsers] = await Promise.all([
      Post.countDocuments({ status: 'draft' }),
      Post.countDocuments({ status: 'published' }),
      User.countDocuments({ role: 'admin' }),
      User.countDocuments({ role: 'reader' }),
    ]);

    res.json({
      posts: {
        draft: draftPosts,
        published: publishedPosts,
        total: draftPosts + publishedPosts,
      },
      // Comment model doesn't exist yet (Phase A3) — placeholder until then
      comments: { pending: 0, approved: 0, total: 0 },
      users: {
        admins: adminUsers,
        readers: readerUsers,
        total: adminUsers + readerUsers,
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
