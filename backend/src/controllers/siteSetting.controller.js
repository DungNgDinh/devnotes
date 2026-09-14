const SiteSetting = require('../models/siteSetting.model');

// GET /api/settings — public
exports.getSettings = async (req, res) => {
  try {
    const settings = await SiteSetting.findOne();
    res.json(settings || new SiteSetting());
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/admin/settings — admin only
exports.updateSettings = async (req, res) => {
  try {
    const settings = await SiteSetting.findOneAndUpdate(
      {},
      { $set: req.body },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    res.json(settings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/admin/settings/upload-logo — admin only
exports.uploadLogo = (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'No image file provided' });
  res.json({ url: `/uploads/${req.file.filename}` });
};
