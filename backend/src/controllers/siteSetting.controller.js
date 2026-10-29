const SiteSetting = require('../models/siteSetting.model');
const catchAsync = require('../utils/catchAsync');

// Flattens nested objects into dot-path keys (e.g. { socialLinks: { facebook: 'x' } }
// becomes { 'socialLinks.facebook': 'x' }) so $set only touches the given
// sub-fields instead of overwriting the whole nested object.
function flatten(obj, prefix = '') {
  return Object.entries(obj).reduce((acc, [key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      Object.assign(acc, flatten(value, path));
    } else {
      acc[path] = value;
    }
    return acc;
  }, {});
}

// GET /api/settings — public
exports.getSettings = catchAsync(async (req, res) => {
  const settings = await SiteSetting.findOne();
  res.json(settings || new SiteSetting());
});

// PUT /api/admin/settings — admin only
exports.updateSettings = catchAsync(async (req, res) => {
  const settings = await SiteSetting.findOneAndUpdate(
    {},
    { $set: flatten(req.body) },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );
  res.json(settings);
});

// POST /api/admin/settings/upload-logo — admin only
exports.uploadLogo = (req, res) => {
  if (!req.file) return res.status(400).json({ message: 'No image file provided' });
  res.json({ url: `/uploads/${req.file.filename}` });
};
