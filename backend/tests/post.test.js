const request = require('supertest');
const app = require('../src/app');
const Post = require('../src/models/post.model');
const Category = require('../src/models/category.model');

describe('GET /api/posts', () => {
  it('only returns published posts', async () => {
    await Post.create({ title: 'Published post', content: 'content', status: 'published' });
    await Post.create({ title: 'Draft post', content: 'content', status: 'draft' });

    const res = await request(app).get('/api/posts');

    expect(res.status).toBe(200);
    expect(res.body.posts).toHaveLength(1);
    expect(res.body.posts[0].title).toBe('Published post');
  });

  it('filters by tag', async () => {
    await Post.create({ title: 'React post', content: 'content', status: 'published', tags: ['react'] });
    await Post.create({ title: 'Vue post', content: 'content', status: 'published', tags: ['vue'] });

    const res = await request(app).get('/api/posts').query({ tag: 'react' });

    expect(res.status).toBe(200);
    expect(res.body.posts).toHaveLength(1);
    expect(res.body.posts[0].title).toBe('React post');
  });

  it('filters by category slug', async () => {
    const travel = await Category.create({ name: 'Travel' });
    await Category.create({ name: 'Food' });
    await Post.create({ title: 'Trip post', content: 'content', status: 'published', category: travel._id });
    await Post.create({ title: 'Food post', content: 'content', status: 'published' });

    const res = await request(app).get('/api/posts').query({ category: travel.slug });

    expect(res.status).toBe(200);
    expect(res.body.posts).toHaveLength(1);
    expect(res.body.posts[0].title).toBe('Trip post');
  });

  it('returns an empty list for an unknown category slug instead of erroring', async () => {
    await Post.create({ title: 'Some post', content: 'content', status: 'published' });

    const res = await request(app).get('/api/posts').query({ category: 'no-such-category' });

    expect(res.status).toBe(200);
    expect(res.body.posts).toEqual([]);
    expect(res.body.pagination.total).toBe(0);
  });

  it('searches by title/content and escapes regex special characters', async () => {
    await Post.create({ title: 'C++ tips', content: 'content', status: 'published' });
    await Post.create({ title: 'Unrelated post', content: 'nothing special here', status: 'published' });

    const res = await request(app).get('/api/posts').query({ search: 'C++' });

    expect(res.status).toBe(200);
    expect(res.body.posts).toHaveLength(1);
    expect(res.body.posts[0].title).toBe('C++ tips');
  });
});

describe('GET /api/posts/:id', () => {
  it('returns a published post by id', async () => {
    const post = await Post.create({ title: 'Published post', content: 'content', status: 'published' });

    const res = await request(app).get(`/api/posts/${post._id}`);

    expect(res.status).toBe(200);
    expect(res.body.title).toBe('Published post');
  });

  it('returns 404 for a draft post even with a valid id', async () => {
    const post = await Post.create({ title: 'Draft post', content: 'content', status: 'draft' });

    const res = await request(app).get(`/api/posts/${post._id}`);

    expect(res.status).toBe(404);
  });
});

describe('GET /api/posts/slug/:slug', () => {
  it('returns a published post by slug with its category populated', async () => {
    const category = await Category.create({ name: 'Travel' });
    const post = await Post.create({
      title: 'Trip to Hanoi',
      content: 'content',
      status: 'published',
      category: category._id,
    });

    const res = await request(app).get(`/api/posts/slug/${post.slug}`);

    expect(res.status).toBe(200);
    expect(res.body.category.name).toBe('Travel');
  });

  it('returns 404 for a draft post slug', async () => {
    const post = await Post.create({ title: 'Draft post', content: 'content', status: 'draft' });

    const res = await request(app).get(`/api/posts/slug/${post.slug}`);

    expect(res.status).toBe(404);
  });
});

describe('GET /api/posts/:id/related', () => {
  it('returns published posts sharing the same category, excluding itself', async () => {
    const category = await Category.create({ name: 'Travel' });
    const post = await Post.create({
      title: 'Trip to Hanoi',
      content: 'content',
      status: 'published',
      category: category._id,
    });
    const related = await Post.create({
      title: 'Trip to Hue',
      content: 'content',
      status: 'published',
      category: category._id,
    });
    await Post.create({ title: 'Unrelated', content: 'content', status: 'published' });

    const res = await request(app).get(`/api/posts/${post._id}/related`);

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0]._id).toBe(String(related._id));
  });

  it('returns an empty array when the post has no category or tags', async () => {
    const post = await Post.create({ title: 'Lonely post', content: 'content', status: 'published' });

    const res = await request(app).get(`/api/posts/${post._id}/related`);

    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it('returns 404 for a malformed id instead of a server error', async () => {
    const res = await request(app).get('/api/posts/not-a-valid-id/related');

    expect(res.status).toBe(404);
  });
});
