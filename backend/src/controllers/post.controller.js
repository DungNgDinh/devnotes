const mongoose = require('mongoose');
const Post = require('../models/post.model');
const Category = require('../models/category.model');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// GET /api/posts — public, published only, paginated
exports.getPosts = catchAsync(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 10));
  const skip = (page - 1) * limit;

  const filter = { status: 'published' };
  if (req.query.tag) {
    const tags = req.query.tag.split(',').map(t => t.trim().toLowerCase()).filter(Boolean);
    if (tags.length) filter.tags = { $in: tags };
  }
  if (req.query.category) {
    const category = await Category.findOne({ slug: req.query.category });
    if (!category) {
      return res.json({ posts: [], pagination: { total: 0, page, limit, totalPages: 0 } });
    }
    filter.category = category._id;
  }
  if (req.query.search) {
    const search = req.query.search.trim();
    if (search) {
      const regex = { $regex: escapeRegex(search), $options: 'i' };
      filter.$or = [{ title: regex }, { content: regex }];
    }
  }

  const [posts, total] = await Promise.all([
    Post.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).populate('category', 'name slug'),
    Post.countDocuments(filter),
  ]);

  res.json({
    posts,
    pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
  });
});

// GET /api/admin/posts — admin only, all statuses, paginated
exports.getAdminPosts = catchAsync(async (req, res) => {
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit) || 10));
  const skip = (page - 1) * limit;

  const filter = {};
  if (['draft', 'published'].includes(req.query.status)) {
    filter.status = req.query.status;
  }
  if (req.query.search) {
    const search = req.query.search.trim();
    if (search.startsWith('#')) {
      const tagQuery = escapeRegex(search.slice(1));
      if (tagQuery) filter.tags = { $regex: tagQuery, $options: 'i' };
    } else if (search) {
      filter.title = { $regex: escapeRegex(search), $options: 'i' };
    }
  }
  if (req.query.category && mongoose.Types.ObjectId.isValid(req.query.category)) {
    filter.category = req.query.category;
  }

  const [posts, total] = await Promise.all([
    Post.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).populate('category', 'name slug'),
    Post.countDocuments(filter),
  ]);

  res.json({
    posts,
    pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
  });
});

// GET /api/posts/admin/:id — admin only, any status (draft or published)
exports.getAdminPostById = catchAsync(async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) throw new AppError('Post not found', 404);
  res.json(post);
});

// GET /api/posts/:id — public, published only
exports.getPostById = catchAsync(async (req, res) => {
  const post = await Post.findOne({ _id: req.params.id, status: 'published' });
  if (!post) throw new AppError('Post not found', 404);
  res.json(post);
});

// GET /api/posts/slug/:slug — public, published only
exports.getPostBySlug = catchAsync(async (req, res) => {
  const post = await Post.findOne({ slug: req.params.slug, status: 'published' }).populate('category', 'name slug');
  if (!post) throw new AppError('Post not found', 404);
  res.json(post);
});

// GET /api/posts/:id/related — public, published posts sharing category/tags
exports.getRelatedPosts = catchAsync(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    throw new AppError('Post not found', 404);
  }

  const post = await Post.findOne({ _id: req.params.id, status: 'published' });
  if (!post) throw new AppError('Post not found', 404);

  const or = [];
  if (post.category) or.push({ category: post.category });
  if (post.tags.length) or.push({ tags: { $in: post.tags } });

  if (!or.length) return res.json([]);

  const limit = Math.min(10, Math.max(1, parseInt(req.query.limit) || 4));

  const related = await Post.find({ _id: { $ne: post._id }, status: 'published', $or: or })
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate('category', 'name slug');

  res.json(related);
});

// POST /api/posts
exports.createPost = catchAsync(async (req, res) => {
  const { title, content, status, tags, coverImage, seo, category } = req.body;
  const post = new Post({ title, content, status, tags, coverImage, seo, category });
  await post.save();
  res.status(201).json(post);
});

// PUT /api/posts/:id
exports.updatePost = catchAsync(async (req, res) => {
  const { title, content, status, tags, coverImage, seo, category } = req.body;
  const post = await Post.findById(req.params.id);
  if (!post) throw new AppError('Post not found', 404);

  post.title = title ?? post.title;
  post.content = content ?? post.content;
  post.status = status ?? post.status;
  post.tags = tags ?? post.tags;
  post.coverImage = coverImage ?? post.coverImage;
  post.category = category ?? post.category;
  if (seo) {
    post.seo.metaTitle = seo.metaTitle ?? post.seo.metaTitle;
    post.seo.metaDescription = seo.metaDescription ?? post.seo.metaDescription;
  }

  await post.save();
  res.json(post);
});

// POST /api/posts/upload-cover
exports.uploadCover = (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'No image file provided' });
  res.json({ url: `/uploads/${req.file.filename}` });
};

// DELETE /api/posts/:id
exports.deletePost = catchAsync(async (req, res) => {
  const post = await Post.findByIdAndDelete(req.params.id);
  if (!post) throw new AppError('Post not found', 404);

  res.json({ message: 'Deleted successfully' });
});
