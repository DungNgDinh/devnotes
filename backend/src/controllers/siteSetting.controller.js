const SiteSetting = require('../models/siteSetting.model');
const catchAsync = require('../utils/catchAsync');

// GET /api/settings — public
exports.getSettings = catchAsync(async (req, res) => {
  const settings = await SiteSetting.findOne();
  res.json(settings || new SiteSetting());
});

// PUT /api/admin/settings — admin only
exports.updateSettings = catchAsync(async (req, res) => {
  const settings = await SiteSetting.findOneAndUpdate(
    {},
    { $set: req.body },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );
  res.json(settings);
});

// POST /api/admin/settings/upload-logo — admin only
exports.uploadLogo = (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'No image file provided' });
  res.json({ url: `/uploads/${req.file.filename}` });
};
