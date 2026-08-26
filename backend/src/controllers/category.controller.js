const Category = require('../models/category.model');

// GET /api/categories — public
// GET /api/admin/categories — admin
exports.getCategories = async (req, res) => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    res.json(categories);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/admin/categories — admin only
exports.createCategory = async (req, res) => {
  try {
    const { name } = req.body;
    const category = new Category({ name });
    await category.save();
    res.status(201).json(category);
  } catch (err) {
    if (err.code === 11000) { // MongoDB duplicate key error (unique index violation on name/slug)
      return res.status(400).json({ message: 'Category name already exists' });
    }
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/admin/categories/:id — admin only
exports.updateCategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) return res.status(404).json({ message: 'Category not found' });

    category.name = req.body.name ?? category.name;
    await category.save();
    res.json(category);
  } catch (err) {
    if (err.code === 11000) { // MongoDB duplicate key error (unique index violation on name/slug)
      return res.status(400).json({ message: 'Category name already exists' });
    }
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/admin/categories/:id — admin only
exports.deleteCategory = async (req, res) => {
  try {
    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) return res.status(404).json({ message: 'Category not found' });

    res.json({ message: 'Deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
