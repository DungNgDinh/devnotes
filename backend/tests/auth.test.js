const request = require('supertest');
const app = require('../src/app');
const User = require('../src/models/user.model');
const Comment = require('../src/models/comment.model');
const Post = require('../src/models/post.model');

async function registerAndLogin({
  username = 'johndoe',
  email = 'john@example.com',
  password = 'password123',
} = {}) {
  await request(app).post('/api/auth/register').send({ username, email, password });
  const res = await request(app).post('/api/auth/login').send({ identifier: username, password });
  return { token: res.body.token, username, email, password };
}

describe('POST /api/auth/register', () => {
  it('creates a reader account', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ username: 'johndoe', email: 'john@example.com', password: 'password123' });

    expect(res.status).toBe(201);

    const user = await User.findOne({ username: 'johndoe' });
    expect(user.role).toBe('reader');
  });

  it('ignores a client-supplied role and still creates a reader', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ username: 'johndoe', email: 'john@example.com', password: 'password123', role: 'admin' });

    expect(res.status).toBe(201);

    const user = await User.findOne({ username: 'johndoe' });
    expect(user.role).toBe('reader');
  });

  it('rejects a duplicate username with 400', async () => {
    await User.create({ username: 'johndoe', email: 'john@example.com', password: 'password123' });

    const res = await request(app)
      .post('/api/auth/register')
      .send({ username: 'johndoe', email: 'someoneelse@example.com', password: 'password123' });

    expect(res.status).toBe(400);
  });
});

describe('POST /api/auth/login', () => {
  beforeEach(async () => {
    await User.create({ username: 'johndoe', email: 'john@example.com', password: 'password123' });
  });

  it('logs in with username and returns a token', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ identifier: 'johndoe', password: 'password123' });

    expect(res.status).toBe(200);
    expect(typeof res.body.token).toBe('string');
  });

  it('logs in with email as the identifier', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ identifier: 'john@example.com', password: 'password123' });

    expect(res.status).toBe(200);
    expect(typeof res.body.token).toBe('string');
  });

  it('rejects a wrong password with 401', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ identifier: 'johndoe', password: 'wrongpassword' });

    expect(res.status).toBe(401);
  });

  it('rejects an unknown identifier with 401', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ identifier: 'nosuchuser', password: 'password123' });

    expect(res.status).toBe(401);
  });

  it('rejects a locked account with 403', async () => {
    await User.updateOne({ username: 'johndoe' }, { isActive: false });

    const res = await request(app)
      .post('/api/auth/login')
      .send({ identifier: 'johndoe', password: 'password123' });

    expect(res.status).toBe(403);
  });
});

describe('POST /api/auth/logout', () => {
  it('revokes the token so it can no longer be used', async () => {
    const { token } = await registerAndLogin();

    const logoutRes = await request(app)
      .post('/api/auth/logout')
      .set('Authorization', `Bearer ${token}`);
    expect(logoutRes.status).toBe(200);

    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);
    expect(meRes.status).toBe(401);
  });
});

describe('GET /api/auth/me', () => {
  it('returns the current user without the password field', async () => {
    const { token, username } = await registerAndLogin();

    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.user.username).toBe(username);
    expect(res.body.user.password).toBeUndefined();
  });

  it('rejects the request without a token', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });
});

describe('PATCH /api/auth/me', () => {
  it('updates username and email', async () => {
    const { token } = await registerAndLogin();

    const res = await request(app)
      .patch('/api/auth/me')
      .set('Authorization', `Bearer ${token}`)
      .send({ username: 'janedoe', email: 'jane@example.com' });

    expect(res.status).toBe(200);
    expect(res.body.user.username).toBe('janedoe');
    expect(res.body.user.email).toBe('jane@example.com');
  });

  it('ignores an attempt to change role or isActive', async () => {
    const { token, username } = await registerAndLogin();

    const res = await request(app)
      .patch('/api/auth/me')
      .set('Authorization', `Bearer ${token}`)
      .send({ role: 'admin', isActive: false });

    expect(res.status).toBe(200);

    const user = await User.findOne({ username });
    expect(user.role).toBe('reader');
    expect(user.isActive).toBe(true);
  });
});

describe('PATCH /api/auth/me/password', () => {
  it('changes the password when the old password is correct', async () => {
    const { token, username } = await registerAndLogin({ password: 'oldpassword' });

    const res = await request(app)
      .patch('/api/auth/me/password')
      .set('Authorization', `Bearer ${token}`)
      .send({ oldPassword: 'oldpassword', newPassword: 'newpassword' });

    expect(res.status).toBe(200);

    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ identifier: username, password: 'newpassword' });
    expect(loginRes.status).toBe(200);
  });

  it('rejects an incorrect old password with 401', async () => {
    const { token } = await registerAndLogin({ password: 'oldpassword' });

    const res = await request(app)
      .patch('/api/auth/me/password')
      .set('Authorization', `Bearer ${token}`)
      .send({ oldPassword: 'wrongpassword', newPassword: 'newpassword' });

    expect(res.status).toBe(401);
  });

  it('rejects a new password shorter than 6 characters with 400', async () => {
    const { token } = await registerAndLogin({ password: 'oldpassword' });

    const res = await request(app)
      .patch('/api/auth/me/password')
      .set('Authorization', `Bearer ${token}`)
      .send({ oldPassword: 'oldpassword', newPassword: '123' });

    expect(res.status).toBe(400);
  });
});

describe('GET /api/auth/me/comments', () => {
  it('only returns the current user\'s comments', async () => {
    const me = await registerAndLogin({ username: 'johndoe', email: 'john@example.com' });
    const other = await registerAndLogin({ username: 'janedoe', email: 'jane@example.com' });

    const meUser = await User.findOne({ username: 'johndoe' });
    const otherUser = await User.findOne({ username: 'janedoe' });

    const post = await Post.create({ title: 'Some post', content: 'content' });

    await Comment.create({ postId: post._id, content: 'mine', userId: meUser._id, status: 'approved' });
    await Comment.create({ postId: post._id, content: 'not mine', userId: otherUser._id, status: 'approved' });

    const res = await request(app)
      .get('/api/auth/me/comments')
      .set('Authorization', `Bearer ${me.token}`);

    expect(res.status).toBe(200);
    expect(res.body.comments).toHaveLength(1);
    expect(res.body.comments[0].content).toBe('mine');
  });
});
