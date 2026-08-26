const mongoose = require('mongoose');

function generateSlug(name) {
  return name
    .toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

const categorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    unique: true,
  },
  slug: {
    type: String,
    unique: true,
    trim: true,
  },
});

categorySchema.pre('save', function () {
  if (!this.slug) {
    this.slug = generateSlug(this.name);
  }
});

module.exports = mongoose.model('Category', categorySchema);
