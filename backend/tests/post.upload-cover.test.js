const fs = require('fs');
const path = require('path');
const request = require('supertest');
const app = require('../src/app');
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

describe('POST /api/admin/posts/upload-cover', () => {
  it('uploads a valid image and returns its url', async () => {
    const res = await request(app)
      .post('/api/admin/posts/upload-cover')
      .set('Authorization', adminAuthHeader())
      .attach('coverImage', PNG_SIGNATURE, 'sample.png');

    expect(res.status).toBe(200);
    expect(res.body.url).toMatch(/^\/uploads\//);

    const filename = path.basename(res.body.url);
    uploadedFiles.push(filename);
    expect(fs.existsSync(path.join(__dirname, '../uploads', filename))).toBe(true);
  });

  it('rejects the request when no file is attached', async () => {
    const res = await request(app)
      .post('/api/admin/posts/upload-cover')
      .set('Authorization', adminAuthHeader());

    expect(res.status).toBe(400);
  });

  it('rejects a non-image file', async () => {
    const res = await request(app)
      .post('/api/admin/posts/upload-cover')
      .set('Authorization', adminAuthHeader())
      .attach('coverImage', Buffer.from('just some text'), 'notes.txt');

    expect(res.status).toBe(400);
  });

  it('rejects the request without an admin token', async () => {
    const res = await request(app)
      .post('/api/admin/posts/upload-cover')
      .attach('coverImage', PNG_SIGNATURE, 'sample.png');

    expect(res.status).toBe(401);
  });

  it('rejects a reader token with 403', async () => {
    const res = await request(app)
      .post('/api/admin/posts/upload-cover')
      .set('Authorization', readerAuthHeader())
      .attach('coverImage', PNG_SIGNATURE, 'sample.png');

    expect(res.status).toBe(403);
  });
});
