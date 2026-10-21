const MenuItem = require('../models/menuItem.model');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');

// GET /api/menu — public
// GET /api/admin/menu — admin
exports.getMenu = catchAsync(async (req, res) => {
  const items = await MenuItem.find().sort({ order: 1 }).populate('parentId', 'label');
  res.json(items);
});

// POST /api/admin/menu — admin only
exports.createMenuItem = catchAsync(async (req, res) => {
  const { label, url, order, parentId } = req.body;
  const item = new MenuItem({ label, url, order, parentId });
  await item.save();
  res.status(201).json(item);
});

// PUT /api/admin/menu/:id — admin only
exports.updateMenuItem = catchAsync(async (req, res) => {
  const item = await MenuItem.findById(req.params.id);
  if (!item) throw new AppError('Menu item not found', 404);

  item.label = req.body.label ?? item.label;
  item.url = req.body.url ?? item.url;
  item.order = req.body.order ?? item.order;
  item.parentId = req.body.parentId ?? item.parentId;
  await item.save();
  res.json(item);
});

// PATCH /api/admin/menu/reorder — admin only, body: { items: [{ id, order }] }
exports.reorderMenuItems = catchAsync(async (req, res) => {
  const { items } = req.body;
  if (!Array.isArray(items) || items.length === 0) {
    throw new AppError('items must be a non-empty array', 400);
  }

  await MenuItem.bulkWrite(
    items.map(({ id, order }) => ({
      updateOne: { filter: { _id: id }, update: { order } },
    }))
  );

  const updated = await MenuItem.find().sort({ order: 1 }).populate('parentId', 'label');
  res.json(updated);
});

// DELETE /api/admin/menu/:id — admin only
exports.deleteMenuItem = catchAsync(async (req, res) => {
  const item = await MenuItem.findByIdAndDelete(req.params.id);
  if (!item) throw new AppError('Menu item not found', 404);

  res.json({ message: 'Deleted successfully' });
});
