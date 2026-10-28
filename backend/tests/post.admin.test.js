const request = require('supertest');
const app = require('../src/app');
const Post = require('../src/models/post.model');
const Category = require('../src/models/category.model');
const { adminAuthHeader, readerAuthHeader } = require('./helpers/auth');

describe('GET /api/admin/posts', () => {
  it('rejects the request without an admin token', async () => {
    const res = await request(app).get('/api/admin/posts');
    expect(res.status).toBe(401);
  });

  it('returns posts of every status', async () => {
    await Post.create({ title: 'Draft post', content: 'content', status: 'draft' });
    await Post.create({ title: 'Published post', content: 'content', status: 'published' });

    const res = await request(app)
      .get('/api/admin/posts')
      .set('Authorization', adminAuthHeader());

    expect(res.status).toBe(200);
    expect(res.body.posts).toHaveLength(2);
  });

  it('filters by status', async () => {
    await Post.create({ title: 'Draft post', content: 'content', status: 'draft' });
    await Post.create({ title: 'Published post', content: 'content', status: 'published' });

    const res = await request(app)
      .get('/api/admin/posts')
      .set('Authorization', adminAuthHeader())
      .query({ status: 'draft' });

    expect(res.status).toBe(200);
    expect(res.body.posts).toHaveLength(1);
    expect(res.body.posts[0].title).toBe('Draft post');
  });

  it('searches by title when the search term has no # prefix', async () => {
    await Post.create({ title: 'Learning React', content: 'content' });
    await Post.create({ title: 'Learning Vue', content: 'content', tags: ['react'] });

    const res = await request(app)
      .get('/api/admin/posts')
      .set('Authorization', adminAuthHeader())
      .query({ search: 'React' });

    expect(res.status).toBe(200);
    expect(res.body.posts).toHaveLength(1);
    expect(res.body.posts[0].title).toBe('Learning React');
  });

  it('searches by tag when the search term is prefixed with #', async () => {
    await Post.create({ title: 'Learning React', content: 'content', tags: ['react'] });
    await Post.create({ title: 'Learning Vue', content: 'content', tags: ['vue'] });

    const res = await request(app)
      .get('/api/admin/posts')
      .set('Authorization', adminAuthHeader())
      .query({ search: '#react' });

    expect(res.status).toBe(200);
    expect(res.body.posts).toHaveLength(1);
    expect(res.body.posts[0].title).toBe('Learning React');
  });

  it('filters by category when given a valid ObjectId', async () => {
    const travel = await Category.create({ name: 'Travel' });
    await Post.create({ title: 'Trip post', content: 'content', category: travel._id });
    await Post.create({ title: 'Other post', content: 'content' });

    const res = await request(app)
      .get('/api/admin/posts')
      .set('Authorization', adminAuthHeader())
      .query({ category: String(travel._id) });

    expect(res.status).toBe(200);
    expect(res.body.posts).toHaveLength(1);
    expect(res.body.posts[0].title).toBe('Trip post');
  });

  it('ignores an invalid category id instead of returning a CastError 500', async () => {
    await Post.create({ title: 'Some post', content: 'content' });

    const res = await request(app)
      .get('/api/admin/posts')
      .set('Authorization', adminAuthHeader())
      .query({ category: 'not-an-object-id' });

    expect(res.status).toBe(200);
    expect(res.body.posts).toHaveLength(1);
  });
});

describe('GET /api/admin/posts/:id', () => {
  it('returns a draft post (unlike the public endpoint)', async () => {
    const post = await Post.create({ title: 'Draft post', content: 'content', status: 'draft' });

    const res = await request(app)
      .get(`/api/admin/posts/${post._id}`)
      .set('Authorization', adminAuthHeader());

    expect(res.status).toBe(200);
    expect(res.body.title).toBe('Draft post');
  });

  it('returns 404 when the post does not exist', async () => {
    const res = await request(app)
      .get('/api/admin/posts/507f1f77bcf86cd799439011')
      .set('Authorization', adminAuthHeader());

    expect(res.status).toBe(404);
  });

  it('rejects a reader token with 403', async () => {
    const post = await Post.create({ title: 'Draft post', content: 'content', status: 'draft' });

    const res = await request(app)
      .get(`/api/admin/posts/${post._id}`)
      .set('Authorization', readerAuthHeader());

    expect(res.status).toBe(403);
  });
});
