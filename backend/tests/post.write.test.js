const request = require('supertest');
const app = require('../src/app');
const Post = require('../src/models/post.model');
const { adminAuthHeader, readerAuthHeader } = require('./helpers/auth');

describe('POST /api/admin/posts', () => {
  it('creates a post and auto-generates a slug', async () => {
    const res = await request(app)
      .post('/api/admin/posts')
      .set('Authorization', adminAuthHeader())
      .send({ title: 'My First Post', content: 'Hello world' });

    expect(res.status).toBe(201);
    expect(res.body.title).toBe('My First Post');
    expect(res.body.slug).toMatch(/^my-first-post-/);
  });

  it('defaults to draft status when none is given', async () => {
    const res = await request(app)
      .post('/api/admin/posts')
      .set('Authorization', adminAuthHeader())
      .send({ title: 'My First Post', content: 'Hello world' });

    expect(res.body.status).toBe('draft');
  });

  it('rejects a reader token with 403', async () => {
    const res = await request(app)
      .post('/api/admin/posts')
      .set('Authorization', readerAuthHeader())
      .send({ title: 'My First Post', content: 'Hello world' });

    expect(res.status).toBe(403);
  });

  it('rejects a missing required field with 400', async () => {
    const res = await request(app)
      .post('/api/admin/posts')
      .set('Authorization', adminAuthHeader())
      .send({ title: 'No content here' });

    expect(res.status).toBe(400);
  });
});

describe('PUT /api/admin/posts/:id', () => {
  it('updates only the given fields, leaving others untouched', async () => {
    const post = await Post.create({
      title: 'Original title',
      content: 'Original content',
      tags: ['original'],
      seo: { metaTitle: 'Original meta title', metaDescription: 'Original meta description' },
    });

    const res = await request(app)
      .put(`/api/admin/posts/${post._id}`)
      .set('Authorization', adminAuthHeader())
      .send({ title: 'Updated title' });

    expect(res.status).toBe(200);
    expect(res.body.title).toBe('Updated title');
    expect(res.body.content).toBe('Original content');
    expect(res.body.tags).toEqual(['original']);
  });

  it('updates seo.metaTitle while keeping the existing metaDescription', async () => {
    const post = await Post.create({
      title: 'Original title',
      content: 'Original content',
      seo: { metaTitle: 'Original meta title', metaDescription: 'Original meta description' },
    });

    const res = await request(app)
      .put(`/api/admin/posts/${post._id}`)
      .set('Authorization', adminAuthHeader())
      .send({ seo: { metaTitle: 'New meta title' } });

    expect(res.status).toBe(200);
    expect(res.body.seo.metaTitle).toBe('New meta title');
    expect(res.body.seo.metaDescription).toBe('Original meta description');
  });

  it('publishes a draft by updating its status', async () => {
    const post = await Post.create({ title: 'Draft post', content: 'content', status: 'draft' });

    const res = await request(app)
      .put(`/api/admin/posts/${post._id}`)
      .set('Authorization', adminAuthHeader())
      .send({ status: 'published' });

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('published');
  });

  it('returns 404 when the post does not exist', async () => {
    const res = await request(app)
      .put('/api/admin/posts/507f1f77bcf86cd799439011')
      .set('Authorization', adminAuthHeader())
      .send({ title: 'Updated title' });

    expect(res.status).toBe(404);
  });
});

describe('DELETE /api/admin/posts/:id', () => {
  it('deletes an existing post', async () => {
    const post = await Post.create({ title: 'To be deleted', content: 'content' });

    const res = await request(app)
      .delete(`/api/admin/posts/${post._id}`)
      .set('Authorization', adminAuthHeader());

    expect(res.status).toBe(200);
    expect(await Post.findById(post._id)).toBeNull();
  });

  it('returns 404 when the post does not exist', async () => {
    const res = await request(app)
      .delete('/api/admin/posts/507f1f77bcf86cd799439011')
      .set('Authorization', adminAuthHeader());

    expect(res.status).toBe(404);
  });

  it('rejects a reader token with 403', async () => {
    const post = await Post.create({ title: 'To be deleted', content: 'content' });

    const res = await request(app)
      .delete(`/api/admin/posts/${post._id}`)
      .set('Authorization', readerAuthHeader());

    expect(res.status).toBe(403);
  });
});
