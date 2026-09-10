const MenuItem = require('../models/menuItem.model');

// GET /api/menu — public
// GET /api/admin/menu — admin
exports.getMenu = async (req, res) => {
  try {
    const items = await MenuItem.find().sort({ order: 1 }).populate('parentId', 'label');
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

// PATCH /api/admin/menu/reorder — admin only, body: { items: [{ id, order }] }
exports.reorderMenuItems = async (req, res) => {
  try {
    const { items } = req.body;
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'items must be a non-empty array' });
    }

    await MenuItem.bulkWrite(
      items.map(({ id, order }) => ({
        updateOne: { filter: { _id: id }, update: { order } },
      }))
    );

    const updated = await MenuItem.find().sort({ order: 1 }).populate('parentId', 'label');
    res.json(updated);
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
