// backend/src/models/siteSetting.model.js
const mongoose = require('mongoose');

const siteSettingSchema = new mongoose.Schema({
  siteName: { type: String, default: '' },
  siteDescription: { type: String, default: '' },
  logoUrl: { type: String, default: '' },
  socialLinks: {
    facebook: { type: String, default: '' },
    twitter: { type: String, default: '' },
    instagram: { type: String, default: '' },
  },
  theme: {
    light: {
      bg: { type: String, default: '#FAF7F2' },
      headerBg: { type: String, default: '#FAF7F2' },
      text: { type: String, default: '#1E2B28' },
      border: { type: String, default: '#E6E1D6' },
    },
    dark: {
      bg: { type: String, default: '#1E2B28' },
      headerBg: { type: String, default: '#2D4A3E' },
      text: { type: String, default: '#FAF7F2' },
      border: { type: String, default: 'rgba(250,247,242,0.18)' },
    },
  },
});

module.exports = mongoose.model('SiteSetting', siteSettingSchema);
