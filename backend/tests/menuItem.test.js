const request = require('supertest');
const app = require('../src/app');
const MenuItem = require('../src/models/menuItem.model');
const { adminAuthHeader, readerAuthHeader } = require('./helpers/auth');

describe('GET /api/menu', () => {
  it('returns menu items sorted by order with parentId populated', async () => {
    const parent = await MenuItem.create({ label: 'Blog', url: '/blog', order: 1 });
    await MenuItem.create({ label: 'Home', url: '/', order: 0 });
    await MenuItem.create({ label: 'Blog > React', url: '/blog/react', order: 2, parentId: parent._id });

    const res = await request(app).get('/api/menu');

    expect(res.status).toBe(200);
    expect(res.body.map((i) => i.label)).toEqual(['Home', 'Blog', 'Blog > React']);
    expect(res.body[2].parentId.label).toBe('Blog');
  });
});

describe('POST /api/admin/menu', () => {
  it('creates a menu item', async () => {
    const res = await request(app)
      .post('/api/admin/menu')
      .set('Authorization', adminAuthHeader())
      .send({ label: 'Home', url: '/', order: 0 });

    expect(res.status).toBe(201);
    expect(res.body.label).toBe('Home');
  });

  it('rejects a missing required field with 400', async () => {
    const res = await request(app)
      .post('/api/admin/menu')
      .set('Authorization', adminAuthHeader())
      .send({ label: 'Home' });

    expect(res.status).toBe(400);
  });

  it('rejects a reader token with 403', async () => {
    const res = await request(app)
      .post('/api/admin/menu')
      .set('Authorization', readerAuthHeader())
      .send({ label: 'Home', url: '/' });

    expect(res.status).toBe(403);
  });
});

describe('PUT /api/admin/menu/:id', () => {
  it('updates only the given fields', async () => {
    const item = await MenuItem.create({ label: 'Home', url: '/', order: 0 });

    const res = await request(app)
      .put(`/api/admin/menu/${item._id}`)
      .set('Authorization', adminAuthHeader())
      .send({ order: 5 });

    expect(res.status).toBe(200);
    expect(res.body.order).toBe(5);
    expect(res.body.label).toBe('Home');
  });

  it('returns 404 when the menu item does not exist', async () => {
    const res = await request(app)
      .put('/api/admin/menu/507f1f77bcf86cd799439011')
      .set('Authorization', adminAuthHeader())
      .send({ order: 5 });

    expect(res.status).toBe(404);
  });
});

describe('PATCH /api/admin/menu/reorder', () => {
  it('updates the order of multiple items in one call', async () => {
    const home = await MenuItem.create({ label: 'Home', url: '/', order: 0 });
    const blog = await MenuItem.create({ label: 'Blog', url: '/blog', order: 1 });

    const res = await request(app)
      .patch('/api/admin/menu/reorder')
      .set('Authorization', adminAuthHeader())
      .send({ items: [{ id: home._id, order: 2 }, { id: blog._id, order: 0 }] });

    expect(res.status).toBe(200);
    expect(res.body.map((i) => i.label)).toEqual(['Blog', 'Home']);
  });

  it('rejects an empty items array with 400', async () => {
    const res = await request(app)
      .patch('/api/admin/menu/reorder')
      .set('Authorization', adminAuthHeader())
      .send({ items: [] });

    expect(res.status).toBe(400);
  });

  it('silently ignores ids that do not exist, without erroring', async () => {
    const home = await MenuItem.create({ label: 'Home', url: '/', order: 0 });

    const res = await request(app)
      .patch('/api/admin/menu/reorder')
      .set('Authorization', adminAuthHeader())
      .send({ items: [{ id: home._id, order: 1 }, { id: '507f1f77bcf86cd799439011', order: 0 }] });

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].order).toBe(1);
  });
});

describe('DELETE /api/admin/menu/:id', () => {
  it('deletes an existing menu item', async () => {
    const item = await MenuItem.create({ label: 'Home', url: '/', order: 0 });

    const res = await request(app)
      .delete(`/api/admin/menu/${item._id}`)
      .set('Authorization', adminAuthHeader());

    expect(res.status).toBe(200);
    expect(await MenuItem.findById(item._id)).toBeNull();
  });

  it('returns 404 when the menu item does not exist', async () => {
    const res = await request(app)
      .delete('/api/admin/menu/507f1f77bcf86cd799439011')
      .set('Authorization', adminAuthHeader());

    expect(res.status).toBe(404);
  });
});
