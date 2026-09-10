const MenuItem = require('../models/menuItem.model');

// GET /api/menu — public
// GET /api/admin/menu — admin
exports.getMenu = async (req, res) => {
  try {
    const items = await MenuItem.find().sort({ order: 1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/admin/menu — admin only
exports.createMenuItem = async (req, res) => {
  try {
    const { label, url, order, parentId } = req.body;
    const item = new MenuItem({ label, url, order, parentId });
    await item.save();
    res.status(201).json(item);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/admin/menu/:id — admin only
exports.updateMenuItem = async (req, res) => {
  try {
    const item = await MenuItem.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Menu item not found' });

    item.label = req.body.label ?? item.label;
    item.url = req.body.url ?? item.url;
    item.order = req.body.order ?? item.order;
    item.parentId = req.body.parentId ?? item.parentId;
    await item.save();
    res.json(item);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/admin/menu/:id — admin only
exports.deleteMenuItem = async (req, res) => {
  try {
    const item = await MenuItem.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: 'Menu item not found' });

    res.json({ message: 'Deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
