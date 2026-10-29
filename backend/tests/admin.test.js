const request = require('supertest');
const app = require('../src/app');
const Post = require('../src/models/post.model');
const User = require('../src/models/user.model');
const Comment = require('../src/models/comment.model');
const { adminAuthHeader, readerAuthHeader } = require('./helpers/auth');

describe('GET /api/admin/stats', () => {
  it('rejects the request without an admin token', async () => {
    const res = await request(app).get('/api/admin/stats');
    expect(res.status).toBe(401);
  });

  it('rejects a reader token with 403', async () => {
    const res = await request(app)
      .get('/api/admin/stats')
      .set('Authorization', readerAuthHeader());

    expect(res.status).toBe(403);
  });

  it('returns zeroed stats when there is no data yet', async () => {
    const res = await request(app)
      .get('/api/admin/stats')
      .set('Authorization', adminAuthHeader());

    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      posts: { draft: 0, published: 0, total: 0 },
      comments: { pending: 0, approved: 0, total: 0 },
      users: { admins: 0, readers: 0, total: 0 },
    });
  });

  it('counts posts, users, and comments correctly', async () => {
    await Post.create({ title: 'Draft 1', content: 'c', status: 'draft' });
    await Post.create({ title: 'Draft 2', content: 'c', status: 'draft' });
    const post = await Post.create({ title: 'Published 1', content: 'c', status: 'published' });
    await Post.create({ title: 'Published 2', content: 'c', status: 'published' });
    await Post.create({ title: 'Published 3', content: 'c', status: 'published' });

    await User.create({ username: 'admin1', email: 'admin1@example.com', password: 'password123', role: 'admin' });
    await User.create({ username: 'reader1', email: 'reader1@example.com', password: 'password123', role: 'reader' });
    await User.create({ username: 'reader2', email: 'reader2@example.com', password: 'password123', role: 'reader' });

    await Comment.create({ postId: post._id, content: 'a', authorName: 'A', status: 'pending' });
    await Comment.create({ postId: post._id, content: 'b', authorName: 'B', status: 'approved' });
    await Comment.create({ postId: post._id, content: 'c', authorName: 'C', status: 'approved' });
    await Comment.create({ postId: post._id, content: 'd', authorName: 'D', status: 'spam' });

    const res = await request(app)
      .get('/api/admin/stats')
      .set('Authorization', adminAuthHeader());

    expect(res.status).toBe(200);
    expect(res.body.posts).toEqual({ draft: 2, published: 3, total: 5 });
    expect(res.body.users).toEqual({ admins: 1, readers: 2, total: 3 });
    expect(res.body.comments).toEqual({ pending: 1, approved: 2, total: 4 });
    expect(res.body.comments.spam).toBeUndefined();
  });
});
