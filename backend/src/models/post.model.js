const mongoose = require('mongoose');

function generateSlug(title) {
  return title
    .toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    + '-' + Math.random().toString(36).slice(2, 6);
}

const postSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  content: {
    type: String,
    required: true
  },
  slug: {
    type: String,
    unique: true,
    trim: true
  },
  status: {
    type: String,
    enum: ['draft', 'published'],
    default: 'draft'
  },
  tags: {
    type: [String],
    default: []
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    default: null
  },
  coverImage: {
    type: String,
    default: ''
  },
  seo: {
    metaTitle: { type: String, default: '', trim: true },
    metaDescription: { type: String, default: '', trim: true },
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

postSchema.pre('save', function () {
  if (!this.slug) {
    this.slug = generateSlug(this.title);
  }
  if (this.tags) {
    this.tags = this.tags.map(tag => tag.trim().toLowerCase()).filter(Boolean);
  }
});

module.exports = mongoose.model('Post', postSchema);
