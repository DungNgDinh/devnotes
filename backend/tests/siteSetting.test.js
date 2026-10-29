const fs = require('fs');
const path = require('path');
const request = require('supertest');
const app = require('../src/app');
const SiteSetting = require('../src/models/siteSetting.model');
const { adminAuthHeader, readerAuthHeader } = require('./helpers/auth');

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const uploadedFiles = [];

afterEach(() => {
  while (uploadedFiles.length) {
    const filename = uploadedFiles.pop();
    const filePath = path.join(__dirname, '../uploads', filename);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  }
});

describe('GET /api/settings', () => {
  it('returns schema defaults when no settings document exists yet', async () => {
    const res = await request(app).get('/api/settings');

    expect(res.status).toBe(200);
    expect(res.body.siteName).toBe('');
    expect(res.body.theme.light.bg).toBe('#FAF7F2');
  });

  it('returns the saved settings when a document exists', async () => {
    await SiteSetting.create({ siteName: 'My Blog' });

    const res = await request(app).get('/api/settings');

    expect(res.status).toBe(200);
    expect(res.body.siteName).toBe('My Blog');
  });
});

describe('PUT /api/admin/settings', () => {
  it('creates the settings document on first update (upsert)', async () => {
    const res = await request(app)
      .put('/api/admin/settings')
      .set('Authorization', adminAuthHeader())
      .send({ siteName: 'My Blog' });

    expect(res.status).toBe(200);
    expect(res.body.siteName).toBe('My Blog');
    expect(await SiteSetting.countDocuments()).toBe(1);
  });

  it('updates the existing document instead of creating a second one', async () => {
    await SiteSetting.create({ siteName: 'Old Name' });

    const res = await request(app)
      .put('/api/admin/settings')
      .set('Authorization', adminAuthHeader())
      .send({ siteName: 'New Name' });

    expect(res.status).toBe(200);
    expect(res.body.siteName).toBe('New Name');
    expect(await SiteSetting.countDocuments()).toBe(1);
  });

  it('merges nested fields instead of overwriting the whole object', async () => {
    await SiteSetting.create({ socialLinks: { facebook: 'fb.com/old', twitter: 'twitter.com/old' } });

    const res = await request(app)
      .put('/api/admin/settings')
      .set('Authorization', adminAuthHeader())
      .send({ socialLinks: { facebook: 'fb.com/new' } });

    expect(res.status).toBe(200);
    expect(res.body.socialLinks.facebook).toBe('fb.com/new');
    expect(res.body.socialLinks.twitter).toBe('twitter.com/old');
  });

  it('merges deeply nested theme fields without touching siblings', async () => {
    await SiteSetting.create({});

    const res = await request(app)
      .put('/api/admin/settings')
      .set('Authorization', adminAuthHeader())
      .send({ theme: { light: { bg: '#FFFFFF' } } });

    expect(res.status).toBe(200);
    expect(res.body.theme.light.bg).toBe('#FFFFFF');
    expect(res.body.theme.light.text).toBe('#1E2B28');
    expect(res.body.theme.dark.bg).toBe('#1E2B28');
  });

  it('rejects a reader token with 403', async () => {
    const res = await request(app)
      .put('/api/admin/settings')
      .set('Authorization', readerAuthHeader())
      .send({ siteName: 'My Blog' });

    expect(res.status).toBe(403);
  });
});

describe('POST /api/admin/settings/upload-logo', () => {
  it('uploads a valid image and returns its url', async () => {
    const res = await request(app)
      .post('/api/admin/settings/upload-logo')
      .set('Authorization', adminAuthHeader())
      .attach('logo', PNG_SIGNATURE, 'logo.png');

    expect(res.status).toBe(200);
    expect(res.body.url).toMatch(/^\/uploads\//);
    uploadedFiles.push(path.basename(res.body.url));
  });

  it('rejects the request when no file is attached', async () => {
    const res = await request(app)
      .post('/api/admin/settings/upload-logo')
      .set('Authorization', adminAuthHeader());

    expect(res.status).toBe(400);
  });
});
