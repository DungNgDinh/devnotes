const Category = require('../models/category.model');
const Post = require('../models/post.model');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');

// GET /api/categories — public
// GET /api/admin/categories — admin
exports.getCategories = catchAsync(async (req, res) => {
  const categories = await Category.find().sort({ name: 1 });
  const withPostCount = await Promise.all(categories.map(async (cat) => ({
    ...cat.toObject(),
    postCount: await Post.countDocuments({ category: cat._id }),
  })));
  res.json(withPostCount);
});

// POST /api/admin/categories — admin only
exports.createCategory = catchAsync(async (req, res) => {
  const { name } = req.body;
  const category = new Category({ name });
  await category.save();
  res.status(201).json(category);
});

// PUT /api/admin/categories/:id — admin only
exports.updateCategory = catchAsync(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) throw new AppError('Category not found', 404);

  category.name = req.body.name ?? category.name;
  category.slug = req.body.slug ?? category.slug;
  await category.save();
  res.json(category);
});

// DELETE /api/admin/categories/:id — admin only
exports.deleteCategory = catchAsync(async (req, res) => {
  const category = await Category.findByIdAndDelete(req.params.id);
  if (!category) throw new AppError('Category not found', 404);

  res.json({ message: 'Deleted successfully' });
});
