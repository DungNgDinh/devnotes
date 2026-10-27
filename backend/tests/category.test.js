const request = require('supertest');
const app = require('../src/app');
const Category = require('../src/models/category.model');
const Post = require('../src/models/post.model');
const { adminAuthHeader } = require('./helpers/auth');

describe('GET /api/categories', () => {
  it('returns an empty array when no categories exist', async () => {
    const res = await request(app).get('/api/categories');

    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it('returns categories with their postCount', async () => {
    const category = await Category.create({ name: 'Travel' });
    await Post.create({
      title: 'Trip to Hanoi',
      content: 'content',
      category: category._id,
    });

    const res = await request(app).get('/api/categories');

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0]).toMatchObject({ name: 'Travel', postCount: 1 });
  });
});

describe('POST /api/admin/categories', () => {
  it('creates a category and auto-generates a slug', async () => {
    const res = await request(app)
      .post('/api/admin/categories')
      .set('Authorization', adminAuthHeader())
      .send({ name: 'Food & Drink' });

    expect(res.status).toBe(201);
    expect(res.body.name).toBe('Food & Drink');
    expect(res.body.slug).toBe('food-drink');
  });

  it('rejects a duplicate category name with 400', async () => {
    await Category.create({ name: 'Travel' });

    const res = await request(app)
      .post('/api/admin/categories')
      .set('Authorization', adminAuthHeader())
      .send({ name: 'Travel' });

    expect(res.status).toBe(400);
  });

  it('rejects the request without a valid admin token', async () => {
    const res = await request(app)
      .post('/api/admin/categories')
      .send({ name: 'Travel' });

    expect(res.status).toBe(401);
  });
});

describe('PUT /api/admin/categories/:id', () => {
  it('updates an existing category', async () => {
    const category = await Category.create({ name: 'Travel' });

    const res = await request(app)
      .put(`/api/admin/categories/${category._id}`)
      .set('Authorization', adminAuthHeader())
      .send({ name: 'Travelling' });

    expect(res.status).toBe(200);
    expect(res.body.name).toBe('Travelling');
  });

  it('returns 404 when the category does not exist', async () => {
    const res = await request(app)
      .put('/api/admin/categories/507f1f77bcf86cd799439011')
      .set('Authorization', adminAuthHeader())
      .send({ name: 'Travelling' });

    expect(res.status).toBe(404);
  });
});

describe('DELETE /api/admin/categories/:id', () => {
  it('deletes an existing category', async () => {
    const category = await Category.create({ name: 'Travel' });

    const res = await request(app)
      .delete(`/api/admin/categories/${category._id}`)
      .set('Authorization', adminAuthHeader());

    expect(res.status).toBe(200);
    expect(await Category.findById(category._id)).toBeNull();
  });

  it('returns 404 when the category does not exist', async () => {
    const res = await request(app)
      .delete('/api/admin/categories/507f1f77bcf86cd799439011')
      .set('Authorization', adminAuthHeader());

    expect(res.status).toBe(404);
  });
});
