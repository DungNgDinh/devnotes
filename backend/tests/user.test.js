const request = require('supertest');
const app = require('../src/app');
const User = require('../src/models/user.model');
const { adminAuthHeader } = require('./helpers/auth');

describe('GET /api/admin/users', () => {
  it('rejects the request without an admin token', async () => {
    const res = await request(app).get('/api/admin/users');
    expect(res.status).toBe(401);
  });

  it('returns users without their password field', async () => {
    await User.create({ username: 'johndoe', email: 'john@example.com', password: 'password123' });

    const res = await request(app)
      .get('/api/admin/users')
      .set('Authorization', adminAuthHeader());

    expect(res.status).toBe(200);
    expect(res.body.users).toHaveLength(1);
    expect(res.body.users[0].password).toBeUndefined();
  });
});

describe('GET /api/admin/users/:id', () => {
  it('returns a user without the password field', async () => {
    const user = await User.create({ username: 'johndoe', email: 'john@example.com', password: 'password123' });

    const res = await request(app)
      .get(`/api/admin/users/${user._id}`)
      .set('Authorization', adminAuthHeader());

    expect(res.status).toBe(200);
    expect(res.body.username).toBe('johndoe');
    expect(res.body.password).toBeUndefined();
  });

  it('returns 404 when the user does not exist', async () => {
    const res = await request(app)
      .get('/api/admin/users/507f1f77bcf86cd799439011')
      .set('Authorization', adminAuthHeader());

    expect(res.status).toBe(404);
  });
});

describe('PATCH /api/admin/users/:id', () => {
  it("promotes another user's role", async () => {
    const user = await User.create({ username: 'johndoe', email: 'john@example.com', password: 'password123' });

    const res = await request(app)
      .patch(`/api/admin/users/${user._id}`)
      .set('Authorization', adminAuthHeader())
      .send({ role: 'admin' });

    expect(res.status).toBe(200);
    expect(res.body.role).toBe('admin');
  });

  it("locks another user's account", async () => {
    const user = await User.create({ username: 'johndoe', email: 'john@example.com', password: 'password123' });

    const res = await request(app)
      .patch(`/api/admin/users/${user._id}`)
      .set('Authorization', adminAuthHeader())
      .send({ isActive: false });

    expect(res.status).toBe(200);
    expect(res.body.isActive).toBe(false);
  });

  it("resets another user's password without leaking it back", async () => {
    const user = await User.create({ username: 'johndoe', email: 'john@example.com', password: 'password123' });

    const res = await request(app)
      .patch(`/api/admin/users/${user._id}`)
      .set('Authorization', adminAuthHeader())
      .send({ password: 'newpassword' });

    expect(res.status).toBe(200);
    expect(res.body.password).toBeUndefined();

    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ identifier: 'johndoe', password: 'newpassword' });
    expect(loginRes.status).toBe(200);
  });

  it('rejects an invalid role with 400', async () => {
    const user = await User.create({ username: 'johndoe', email: 'john@example.com', password: 'password123' });

    const res = await request(app)
      .patch(`/api/admin/users/${user._id}`)
      .set('Authorization', adminAuthHeader())
      .send({ role: 'superadmin' });

    expect(res.status).toBe(400);
  });

  it('rejects a password shorter than 6 characters with 400', async () => {
    const user = await User.create({ username: 'johndoe', email: 'john@example.com', password: 'password123' });

    const res = await request(app)
      .patch(`/api/admin/users/${user._id}`)
      .set('Authorization', adminAuthHeader())
      .send({ password: '123' });

    expect(res.status).toBe(400);
  });

  it('prevents an admin from demoting their own role', async () => {
    const admin = await User.create({ username: 'admin1', email: 'admin1@example.com', password: 'password123', role: 'admin' });

    const res = await request(app)
      .patch(`/api/admin/users/${admin._id}`)
      .set('Authorization', adminAuthHeader({ userId: String(admin._id) }))
      .send({ role: 'reader' });

    expect(res.status).toBe(400);
  });

  it('prevents an admin from deactivating their own account', async () => {
    const admin = await User.create({ username: 'admin1', email: 'admin1@example.com', password: 'password123', role: 'admin' });

    const res = await request(app)
      .patch(`/api/admin/users/${admin._id}`)
      .set('Authorization', adminAuthHeader({ userId: String(admin._id) }))
      .send({ isActive: false });

    expect(res.status).toBe(400);
  });

  it('still allows an admin to change their own password', async () => {
    const admin = await User.create({ username: 'admin1', email: 'admin1@example.com', password: 'password123', role: 'admin' });

    const res = await request(app)
      .patch(`/api/admin/users/${admin._id}`)
      .set('Authorization', adminAuthHeader({ userId: String(admin._id) }))
      .send({ password: 'newpassword' });

    expect(res.status).toBe(200);
  });

  it('returns 404 when the target user does not exist', async () => {
    const res = await request(app)
      .patch('/api/admin/users/507f1f77bcf86cd799439011')
      .set('Authorization', adminAuthHeader())
      .send({ role: 'admin' });

    expect(res.status).toBe(404);
  });
});

describe('DELETE /api/admin/users/:id', () => {
  it('deletes another user', async () => {
    const user = await User.create({ username: 'johndoe', email: 'john@example.com', password: 'password123' });

    const res = await request(app)
      .delete(`/api/admin/users/${user._id}`)
      .set('Authorization', adminAuthHeader());

    expect(res.status).toBe(200);
    expect(await User.findById(user._id)).toBeNull();
  });

  it('prevents an admin from deleting their own account', async () => {
    const admin = await User.create({ username: 'admin1', email: 'admin1@example.com', password: 'password123', role: 'admin' });

    const res = await request(app)
      .delete(`/api/admin/users/${admin._id}`)
      .set('Authorization', adminAuthHeader({ userId: String(admin._id) }));

    expect(res.status).toBe(400);
    expect(await User.findById(admin._id)).not.toBeNull();
  });

  it('returns 404 when the user does not exist', async () => {
    const res = await request(app)
      .delete('/api/admin/users/507f191e810c19729de860ea')
      .set('Authorization', adminAuthHeader());

    expect(res.status).toBe(404);
  });
});
